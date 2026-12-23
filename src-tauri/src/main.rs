#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::{
    net::{SocketAddr, TcpStream},
    path::{Path, PathBuf},
    sync::{
        Arc, Mutex,
        atomic::{AtomicBool, Ordering},
    },
    time::{Duration, Instant},
};
use tauri::{
    AppHandle, LogicalSize, Manager, WebviewWindow, WindowEvent,
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
};

#[derive(Clone, Default, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
struct WindowBounds {
    width: f64,
    height: f64,
    user_resized: bool,
}

fn state_path(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|dir| dir.join("komodoro_state.json"))
        .map_err(|error| error.to_string())
}

fn state_backup_path(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|dir| dir.join("komodoro_state.backup.json"))
        .map_err(|error| error.to_string())
}

fn state_pre_update_path(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|dir| dir.join("komodoro_state.pre-update.json"))
        .map_err(|error| error.to_string())
}

fn read_json_value(path: &Path) -> Option<Value> {
    let bytes = std::fs::read(path).ok()?;
    serde_json::from_slice(&bytes).ok()
}

fn load_state_with_fallback(
    primary: &Path,
    backup: &Path,
    pre_update: &Path,
) -> Option<Value> {
    read_json_value(primary)
        .or_else(|| read_json_value(backup))
        .or_else(|| read_json_value(pre_update))
}

fn save_state_with_backup(primary: &Path, backup: &Path, state: &Value) -> Result<(), String> {
    if primary.is_file() {
        let _ = std::fs::copy(primary, backup);
    }
    write_json_atomic(primary, state)
}

fn window_bounds_path(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|dir| dir.join("window-bounds-v2.json"))
        .map_err(|error| error.to_string())
}

fn write_json_atomic<T: Serialize>(path: &Path, value: &T) -> Result<(), String> {
    let parent = path
        .parent()
        .ok_or("State path has no parent directory.")?;
    std::fs::create_dir_all(parent).map_err(|error| error.to_string())?;
    let mut file = tempfile::NamedTempFile::new_in(parent).map_err(|error| error.to_string())?;
    serde_json::to_writer_pretty(&mut file, value).map_err(|error| error.to_string())?;
    file.as_file()
        .sync_all()
        .map_err(|error| error.to_string())?;
    file.persist(path).map_err(|error| error.to_string())?;
    Ok(())
}

const COMPACT_WIDTH: f64 = 360.0;
const COMPACT_HEIGHT: f64 = 560.0;
const MIN_WIDTH: f64 = 320.0;
const MIN_HEIGHT: f64 = 460.0;
const MINI_WIDTH: f64 = 264.0;
const MINI_HEIGHT: f64 = 162.0;
const MINI_MIN_WIDTH: f64 = 240.0;
const MINI_MIN_HEIGHT: f64 = 152.0;

struct MiniModeState(AtomicBool);

fn compute_proper_window_size(work_w: u32, work_h: u32, scale_factor: f64) -> (f64, f64) {
    let scale = if scale_factor > 0.1 { scale_factor } else { 1.0 };
    let avail_w = work_w as f64 / scale;
    let avail_h = work_h as f64 / scale;
    let max_w = (avail_w - 24.0).max(MIN_WIDTH);
    let max_h = (avail_h - 24.0).max(MIN_HEIGHT);
    let w = COMPACT_WIDTH.min(max_w).max(MIN_WIDTH).round();
    let h = COMPACT_HEIGHT.min(max_h).max(MIN_HEIGHT).round();
    (w, h)
}

fn clamp_bounds_to_work_area(
    width: f64,
    height: f64,
    work_w: u32,
    work_h: u32,
    scale_factor: f64,
) -> (f64, f64) {
    let scale = if scale_factor > 0.1 { scale_factor } else { 1.0 };
    let avail_w = (work_w as f64 / scale - 16.0).max(MIN_WIDTH);
    let avail_h = (work_h as f64 / scale - 16.0).max(MIN_HEIGHT);
    (
        width.clamp(MIN_WIDTH, avail_w).round(),
        height.clamp(MIN_HEIGHT, avail_h).round(),
    )
}

fn load_window_bounds(path: &Path) -> WindowBounds {
    std::fs::read(path)
        .ok()
        .and_then(|bytes| serde_json::from_slice(&bytes).ok())
        .unwrap_or_default()
}

fn apply_proper_window_bounds(win: &WebviewWindow, bounds: &WindowBounds) -> (f64, f64, f64) {
    if let Ok(Some(monitor)) = win.current_monitor() {
        let work = monitor.work_area();
        let scale = monitor.scale_factor();
        let (auto_w, auto_h) = compute_proper_window_size(work.size.width, work.size.height, scale);
        let (target_w, target_h) =
            if bounds.user_resized && bounds.width >= MIN_WIDTH && bounds.height >= MIN_HEIGHT {
                clamp_bounds_to_work_area(
                    bounds.width,
                    bounds.height,
                    work.size.width,
                    work.size.height,
                    scale,
                )
            } else {
                (auto_w, auto_h)
            };
        let _ = win.set_size(LogicalSize::new(target_w, target_h));
        let _ = win.center();
        return (target_w, target_h, scale);
    }
    (COMPACT_WIDTH, COMPACT_HEIGHT, 1.0)
}

#[tauri::command]
fn set_mini_mode(app: AppHandle, mini: bool) -> Result<(), String> {
    if let Some(flag) = app.try_state::<MiniModeState>() {
        flag.0.store(mini, Ordering::SeqCst);
    }
    if let Some(win) = app.get_webview_window("main") {
        if mini {
            if win.is_maximized().unwrap_or(false) {
                let _ = win.unmaximize();
            }
            let _ = win.set_min_size(Some(LogicalSize::new(MINI_MIN_WIDTH, MINI_MIN_HEIGHT)));
            let _ = win.set_size(LogicalSize::new(MINI_WIDTH, MINI_HEIGHT));
        } else {
            let _ = win.set_min_size(Some(LogicalSize::new(MIN_WIDTH, MIN_HEIGHT)));
            let bounds_file = window_bounds_path(&app)?;
            let saved = load_window_bounds(&bounds_file);
            apply_proper_window_bounds(&win, &saved);
        }
    }
    Ok(())
}

#[tauri::command]
fn reset_window_size(app: AppHandle) -> Result<(), String> {
    let path = window_bounds_path(&app)?;
    let _ = write_json_atomic(&path, &WindowBounds::default());
    if let Some(win) = app.get_webview_window("main") {
        if win.is_maximized().unwrap_or(false) {
            let _ = win.unmaximize();
        }
        apply_proper_window_bounds(&win, &WindowBounds::default());
    }
    Ok(())
}

#[tauri::command]
fn load_state(app: AppHandle) -> Result<Option<Value>, String> {
    let primary = state_path(&app)?;
    let backup = state_backup_path(&app)?;
    let pre_update = state_pre_update_path(&app)?;
    Ok(load_state_with_fallback(&primary, &backup, &pre_update))
}

#[tauri::command]
fn save_state(app: AppHandle, state: Value) -> Result<(), String> {
    let primary = state_path(&app)?;
    let backup = state_backup_path(&app)?;
    save_state_with_backup(&primary, &backup, &state)
}

#[tauri::command]
fn backup_before_update(app: AppHandle, state: Value) -> Result<(), String> {
    let primary = state_path(&app)?;
    let backup = state_backup_path(&app)?;
    let pre_update = state_pre_update_path(&app)?;
    write_json_atomic(&pre_update, &state)?;
    save_state_with_backup(&primary, &backup, &state)
}

#[tauri::command]
async fn measure_latency() -> Option<u64> {
    tauri::async_runtime::spawn_blocking(|| {
        let targets: [SocketAddr; 2] = [
            ([1, 1, 1, 1], 443).into(),
            ([8, 8, 8, 8], 443).into(),
        ];
        let timeout = Duration::from_secs(2);
        for addr in targets {
            let start = Instant::now();
            if TcpStream::connect_timeout(&addr, timeout).is_ok() {
                return Some(start.elapsed().as_millis().max(1) as u64);
            }
        }
        None
    })
    .await
    .ok()
    .flatten()
}

#[tauri::command]
async fn send_telegram_message(
    bot_token: String,
    chat_id: String,
    text: String,
) -> Result<(), String> {
    let token = bot_token.trim();
    let chat = chat_id.trim();
    if token.is_empty() || chat.is_empty() {
        return Err("Bot Token dan Chat ID wajib diisi.".to_owned());
    }

    let client = reqwest::Client::builder()
        .user_agent("Komodoro-Desktop")
        .timeout(Duration::from_secs(10))
        .build()
        .map_err(|error| format!("Gagal membuat HTTP client: {error}"))?;

    let url = format!("https://api.telegram.org/bot{token}/sendMessage");
    let response = client
        .post(&url)
        .json(&json!({
            "chat_id": chat,
            "text": text,
        }))
        .send()
        .await
        .map_err(|_| "Tidak dapat menghubungi Telegram (periksa koneksi internet).".to_owned())?;

    if !response.status().is_success() {
        let body: Value = response.json().await.unwrap_or_default();
        let desc = body["description"]
            .as_str()
            .unwrap_or("Bot Token atau Chat ID tidak valid.");
        return Err(format!("Telegram menolak pesan: {desc}"));
    }

    Ok(())
}

#[tauri::command]
async fn fetch_release_notes() -> Result<Value, String> {
    let client = reqwest::Client::builder()
        .user_agent("Komodoro-Desktop-Updater")
        .timeout(Duration::from_secs(10))
        .build()
        .map_err(|error| format!("Could not initialize HTTP client: {error}"))?;

    let response = client
        .get("https://api.github.com/repos/fiansyahm31125/komodoro-releases/releases")
        .query(&[("per_page", "8")])
        .header("Accept", "application/vnd.github+json")
        .send()
        .await
        .map_err(|_| "Tidak dapat memuat catatan rilis dari GitHub (mode offline).".to_owned())?;

    if !response.status().is_success() {
        return Err(format!(
            "GitHub API mengembalikan status {}.",
            response.status()
        ));
    }

    let releases: Vec<Value> = response
        .json()
        .await
        .map_err(|_| "Gagal membaca data catatan rilis.".to_owned())?;

    let items: Vec<Value> = releases
        .into_iter()
        .filter(|rel| rel["draft"] != true)
        .map(|rel| {
            json!({
                "tag": rel["tag_name"].as_str().unwrap_or_default(),
                "name": rel["name"].as_str().unwrap_or_default(),
                "body": rel["body"].as_str().unwrap_or_default(),
                "publishedAt": rel["published_at"].as_str().unwrap_or_default(),
                "url": rel["html_url"].as_str().unwrap_or_default(),
            })
        })
        .collect();

    Ok(Value::Array(items))
}

fn show_main_window(app: &AppHandle) {
    if let Some(win) = app.get_webview_window("main") {
        let _ = win.unminimize();
        let _ = win.show();
        let _ = win.set_focus();
    }
}

#[tauri::command]
fn popup_window(app: AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("main") {
        let was_on_top = win.is_always_on_top().unwrap_or(false);
        let _ = win.unminimize();
        let _ = win.show();
        if !was_on_top {
            let _ = win.set_always_on_top(true);
        }
        let _ = win.set_focus();
        let _ = win.request_user_attention(Some(tauri::UserAttentionType::Informational));
        if !was_on_top {
            let win_clone = win.clone();
            std::thread::spawn(move || {
                std::thread::sleep(Duration::from_millis(800));
                let _ = win_clone.set_always_on_top(false);
            });
        }
    }
    Ok(())
}

fn setup_tray(app: &AppHandle) -> tauri::Result<()> {
    let show_item = MenuItem::with_id(app, "show", "Tampilkan Komodoro", true, None::<&str>)?;
    let quit_item = MenuItem::with_id(app, "quit", "Keluar", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&show_item, &quit_item])?;

    let mut builder = TrayIconBuilder::with_id("komodoro-tray")
        .tooltip("Komodoro — Ruang Fokus")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id.as_ref() {
            "show" => show_main_window(app),
            "quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show_main_window(tray.app_handle());
            }
        });

    if let Some(icon) = app.default_window_icon() {
        builder = builder.icon(icon.clone());
    }

    builder.build(app)?;
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .manage(MiniModeState(AtomicBool::new(false)))
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .setup(|app| {
            setup_tray(app.handle())?;
            if let Some(main_win) = app.get_webview_window("main") {
                let bounds_file = app.path().app_data_dir()?.join("window-bounds-v2.json");
                let saved = load_window_bounds(&bounds_file);
                let (init_w, init_h, scale) = apply_proper_window_bounds(&main_win, &saved);
                let state_bounds = Arc::new(Mutex::new((saved, init_w, init_h, scale)));
                let programmatic_until =
                    Arc::new(Mutex::new(Instant::now() + Duration::from_millis(600)));
                let was_maximized =
                    Arc::new(AtomicBool::new(main_win.is_maximized().unwrap_or(false)));
                let win_ref = main_win.clone();
                let bounds_file_ev = bounds_file.clone();
                let app_handle_ev = app.handle().clone();

                main_win.on_window_event(move |event| {
                    if let WindowEvent::CloseRequested { api, .. } = event {
                        api.prevent_close();
                        let _ = win_ref.hide();
                        return;
                    }
                    if let WindowEvent::Resized(phys) = event {
                        if phys.width == 0 || phys.height == 0 {
                            return;
                        }
                        if app_handle_ev
                            .try_state::<MiniModeState>()
                            .is_some_and(|m| m.0.load(Ordering::SeqCst))
                        {
                            return;
                        }
                        let is_max = win_ref.is_maximized().unwrap_or(false);
                        if is_max {
                            was_maximized.store(true, Ordering::SeqCst);
                            return;
                        }
                        if was_maximized.swap(false, Ordering::SeqCst) {
                            if let Ok(mut until) = programmatic_until.lock() {
                                *until = Instant::now() + Duration::from_millis(500);
                            }
                            if let Ok(mut guard) = state_bounds.lock() {
                                let (nw, nh, nscale) =
                                    apply_proper_window_bounds(&win_ref, &guard.0);
                                guard.1 = nw;
                                guard.2 = nh;
                                guard.3 = nscale;
                            }
                            return;
                        }
                        let in_cooldown = programmatic_until
                            .lock()
                            .is_ok_and(|until| Instant::now() < *until);
                        if in_cooldown {
                            return;
                        }
                        if let Ok(mut guard) = state_bounds.lock() {
                            let cur_scale = win_ref.scale_factor().unwrap_or(guard.3);
                            let lw = (phys.width as f64 / cur_scale).round();
                            let lh = (phys.height as f64 / cur_scale).round();
                            if lw >= MIN_WIDTH
                                && lh >= MIN_HEIGHT
                                && ((lw - guard.1).abs() > 6.0 || (lh - guard.2).abs() > 6.0)
                            {
                                guard.0 = WindowBounds {
                                    width: lw,
                                    height: lh,
                                    user_resized: true,
                                };
                                guard.1 = lw;
                                guard.2 = lh;
                                guard.3 = cur_scale;
                                let _ = write_json_atomic(&bounds_file_ev, &guard.0);
                            }
                        }
                    }
                });
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            load_state,
            save_state,
            backup_before_update,
            measure_latency,
            send_telegram_message,
            fetch_release_notes,
            set_mini_mode,
            reset_window_size,
            popup_window
        ])
        .run(tauri::generate_context!())
        .expect("error while running Komodoro");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn compute_proper_window_size_scales_safely_within_work_area() {
        let (w_laptop, h_laptop) = compute_proper_window_size(1366, 728, 1.0);
        assert_eq!(w_laptop, 360.0);
        assert_eq!(h_laptop, 560.0);

        let (w_fhd, h_fhd) = compute_proper_window_size(1920, 1040, 1.0);
        assert_eq!(w_fhd, 360.0);
        assert_eq!(h_fhd, 560.0);

        let (w_hidpi, h_hidpi) = compute_proper_window_size(2560, 1440, 2.0);
        assert_eq!(w_hidpi, 360.0);
        assert_eq!(h_hidpi, 560.0);
    }

    #[test]
    fn load_state_recovers_from_backup_when_primary_corrupt() {
        let dir = tempfile::tempdir().expect("tempdir");
        let primary = dir.path().join("komodoro_state.json");
        let backup = dir.path().join("komodoro_state.backup.json");
        let pre_update = dir.path().join("komodoro_state.pre-update.json");

        let saved = json!({ "completedSessionsToday": 4, "totalMinutesToday": 100 });
        save_state_with_backup(&primary, &backup, &saved).expect("initial save");
        let updated = json!({ "completedSessionsToday": 5, "totalMinutesToday": 125 });
        save_state_with_backup(&primary, &backup, &updated).expect("second save");

        // Corrupt primary file; loader must recover from backup cleanly
        std::fs::write(&primary, "{corrupt json").expect("corrupt primary");
        let recovered = load_state_with_fallback(&primary, &backup, &pre_update)
            .expect("should recover from backup");
        assert_eq!(recovered["completedSessionsToday"], 4);

        // Corrupt backup too; loader must recover from pre-update snapshot
        write_json_atomic(&pre_update, &updated).expect("pre-update snapshot");
        std::fs::write(&backup, "broken").expect("corrupt backup");
        let recovered_pre = load_state_with_fallback(&primary, &backup, &pre_update)
            .expect("should recover from pre-update snapshot");
        assert_eq!(recovered_pre["completedSessionsToday"], 5);
    }
}
