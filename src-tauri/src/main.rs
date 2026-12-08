#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde_json::{Value, json};
use std::{
    path::{Path, PathBuf},
    time::Duration,
};
use tauri::{AppHandle, Manager};

fn state_path(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|dir| dir.join("komodoro_state.json"))
        .map_err(|error| error.to_string())
}

fn write_json_atomic(path: &Path, value: &Value) -> Result<(), String> {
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

#[tauri::command]
fn load_state(app: AppHandle) -> Result<Option<Value>, String> {
    let path = state_path(&app)?;
    match std::fs::read(&path) {
        Ok(bytes) => {
            let parsed: Value = serde_json::from_slice(&bytes)
                .map_err(|error| format!("Could not parse saved state: {error}"))?;
            Ok(Some(parsed))
        }
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(format!("Could not read saved state: {error}")),
    }
}

#[tauri::command]
fn save_state(app: AppHandle, state: Value) -> Result<(), String> {
    let path = state_path(&app)?;
    write_json_atomic(&path, &state)
}

#[tauri::command]
async fn fetch_release_notes() -> Result<Value, String> {
    let client = reqwest::Client::builder()
        .user_agent("Komodoro-Desktop-Updater")
        .timeout(Duration::from_secs(10))
        .build()
        .map_err(|error| format!("Could not initialize HTTP client: {error}"))?;

    let response = client
        .get("https://api.github.com/repos/fiansyahm31125/komodoro/releases")
        .query(&[("per_page", "8")])
        .header("Accept", "application/vnd.github+json")
        .send()
        .await
        .map_err(|_| "Tidak dapat memuat catatan rilis dari GitHub (mode offline).".to_owned())?;

    if !response.status().is_success() {
        return Err(format!("GitHub API mengembalikan status {}.", response.status()));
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

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            load_state,
            save_state,
            fetch_release_notes
        ])
        .run(tauri::generate_context!())
        .expect("error while running Komodoro");
}
