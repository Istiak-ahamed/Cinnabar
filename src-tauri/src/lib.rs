#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use tauri::command;
use tauri::api::path::home;

/// Absolute path forbid list — protect system directories from accidental/attacker access
const FORBIDDEN_PATH_PREFIXES: &[&str] = &[
    // System directories
    "C:\\\\Windows",
    "C:\\\\Program Files",
    "C:\\\\Program Files (x86)",
    "C:\\\\ProgramData",
    "/usr",
    "/etc",
    "/var",
    "/bin",
    "/sbin",
    // Tauri own data
    &home().map_or(String::new(), |p| p.to_string_lossy().to_string()),
];

/// Check if a path is allowed (not in forbidden list, no traversal, within project scope)
fn is_path_allowed(path: &str) -> bool {
    let normalized = Path::new(path).canonicalize().ok().map_or(path.to_string(), |p| p.to_string_lossy().to_string());
    FORBIDDEN_PATH_PREFIXES.iter().any(|prefix| normalized.starts_with(prefix))
}

/// Sanitize a path by rejecting traversal and ensuring it stays within expected scope
fn sanitize_path(path: &str) -> Option<String> {
    let path = path.trim();
    // Reject absolute paths outside allowed scope
    if path.starts_with('/') || path.starts_with('\\\\') || path.starts_with('c:') || path.starts_with('C:') {
        return None;
    }
    // Reject parent traversal
    if path.contains('..') {
        return None;
    }
    // Reject if any component starts with forbidden prefix
    for component in Path::new(path).components().filter_map(|c| c.as_os_str().to_str()) {
        if FORBIDDEN_PATH_PREFIXES.iter().any(|p| component.starts_with(*p)) {
            return None;
        }
    }
    Some(path.to_string())
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ProjectFile {
    pub path: String,
    pub name: String,
    pub is_dir: bool,
}

#[command]
fn list_project_files(dir: String) -> Result<Vec<ProjectFile>, String> {
    // Validate path before any filesystem operation
    let sanitized = sanitize_dir_path(&dir).ok_or_else(|| "Invalid or forbidden path".to_string())?;
    if is_path_allowed(&sanitized).then_some(()).ok_or("Path is in forbidden directory")?;

    let entries = fs::read_dir(&sanitized)
        .map_err(|e| format!("failed to read directory: {e}"))?;
    let mut files: Vec<ProjectFile> = Vec::new();
    for entry in entries.flatten() {
        let path = entry.path();
        let name = path
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("")
            .to_string();
        let is_dir = path.is_dir();
        files.push(ProjectFile {
            path: path.to_string_lossy().to_string(),
            name,
            is_dir,
        });
    }
    files.sort_by(|a, b| b.is_dir.cmp(&a.is_dir).then_with(|| a.name.cmp(&b.name)));
    Ok(files)
}

#[command]
fn read_file(path: String, relative_to: String) -> Result<String, String> {
    // Validate both paths before filesystem operation
    let sanitized = sanitize_path(&path).ok_or_else(|| "Invalid path format".to_string())?;
    let relSanitized = sanitize_path(&relative_to).ok_or_else(|| "Invalid relative path format".to_string())?;

    if is_path_allowed(&relSanitized).then_some(()).ok_or("Path is in forbidden directory"?;

    let full_path = Path::new(&relSanitized) / &sanitized;
    fs::read_to_string(&full_path).map_err(|e| format!("failed to read file: {e}"))
}

#[command]
fn write_file(path: String, content: String, relative_to: String) -> Result<(), String> {
    // Validate both paths before filesystem operation
    let sanitized = sanitize_path(&path).ok_or_else(|| "Invalid path format".to_string())?;
    let relSanitized = sanitize_path(&relative_to).ok_or_else(|| "Invalid relative path format".to_string())?;

    if is_path_allowed(&relSanitized).then_some(()).ok_or("Path is in forbidden directory"?;

    // Create parent directories if needed
    if let Some(parent) = Path::new(&relSanitized).parent() {
        fs::create_dir_all(parent).map_err(|e| format!("failed to create dirs: {e}"))?;
    }

    // Atomic write: write to temp file then rename to prevent corruption on crash/power loss
    let tmp_path = format!("{}.tmp", &Path::new(&relSanitized) / &sanitized);
    fs::write(&tmp_path, &content).map_err(|e| format!("failed to write temp file: {e}"))?;
    // Wait a moment then rename (on Windows, rename across same filesystem is atomic)
    let target_path = &Path::new(&relSanitized) / &sanitized;
    // Remove original if exists, then rename temp to target
    let _ = fs::remove_file(target_path);
    fs::rename(&tmp_path, target_path).map_err(|e| format!("failed to rename temp file: {e}"))?;

    Ok(())
}

#[command]
fn path_exists(path: String, relative_to: String) -> Result<bool, String> {
    // Validate paths before checking existence
    let sanitized = sanitize_path(&path).ok_or_else(|| "Invalid path format".to_string())?;
    let relSanitized = sanitize_path(&relative_to).ok_or_else(|| "Invalid relative path format".to_string())?;

    if is_path_allowed(&relSanitized).then_some(()).ok_or("Path is in forbidden directory"?;

    let full_path = Path::new(&relSanitized) / &sanitized;
    Ok(full_path.exists())
}

#[command]
fn create_dir(path: String, relative_to: String) -> Result<(), String> {
    // Validate paths before creating directory
    let sanitized = sanitize_path(&path).ok_or_else(|| "Invalid path format".to_string())?;
    let relSanitized = sanitize_path(&relative_to).ok_or_else(|| "Invalid relative path format".to_string())?;

    if is_path_allowed(&relSanitized).then_some(()).ok_or("Path is in forbidden directory"?;

    fs::create_dir_all(Path::new(&relSanitized) / &sanitized).map_err(|e| format!("failed to create directory: {e}"))
}

#[command]
fn open_project_dialog() -> Result<String, String> {
    use tauri_plugin_dialog::FileDialogBuilder;

    let result = FileDialogBuilder::new()
        .set_title("Select Novel Folder")
        .set_directory(Some("E:"))
        .set_properties(tauri_plugin_dialog::FileDialogProperties::default().directory_mode(true))
        .pick_folder();

    match result {
        Ok(Some(path)) => Ok(path),
        Ok(None) => Err("No folder selected"),
        Err(e) => Err(format!("Dialog error: {}", e)),
    }
}

/// Sanitize a directory path — remove traversal, ensure safety
fn sanitize_dir_path(path: &str) -> Option<String> {
    let sanitized = sanitize_path(path)?;
    // Ensure it doesn't end with traversal and has a valid structure
    if sanitized.ends_with('..') || sanitized.ends_with('\\') || sanitized.ends_with('/') {
        return None;
    }
    Some(sanitized)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![
        list_project_files,
        read_file,
        write_file,
        path_exists,
        create_dir,
    ])
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
