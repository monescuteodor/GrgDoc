
#[tauri::command]
async fn save_file(path: String, content: String) -> Result<(), String> {
    if let Some(parent) = std::path::Path::new(&path).parent() {
        std::fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    std::fs::write(&path, &content).map_err(|e| e.to_string())
}

#[tauri::command]
async fn read_file(path: String) -> Result<String, String> {
    std::fs::read_to_string(&path).map_err(|e| e.to_string())
}

#[tauri::command]
async fn get_system_fonts() -> Vec<String> {
    vec![
        "Arial".into(),
        "Arial Black".into(),
        "Bahnschrift".into(),
        "Calibri".into(),
        "Cambria".into(),
        "Cambria Math".into(),
        "Candara".into(),
        "Comic Sans MS".into(),
        "Consolas".into(),
        "Constantia".into(),
        "Corbel".into(),
        "Courier New".into(),
        "Ebrima".into(),
        "Franklin Gothic Medium".into(),
        "Gabriola".into(),
        "Gadugi".into(),
        "Georgia".into(),
        "Impact".into(),
        "Ink Free".into(),
        "Javanese Text".into(),
        "Leelawadee UI".into(),
        "Lucida Console".into(),
        "Lucida Sans Unicode".into(),
        "Malgun Gothic".into(),
        "Microsoft Himalaya".into(),
        "Microsoft JhengHei".into(),
        "Microsoft New Tai Lue".into(),
        "Microsoft PhagsPa".into(),
        "Microsoft Sans Serif".into(),
        "Microsoft Tai Le".into(),
        "Microsoft YaHei".into(),
        "Microsoft Yi Baiti".into(),
        "MingLiU-ExtB".into(),
        "Mongolian Baiti".into(),
        "MS Gothic".into(),
        "MV Boli".into(),
        "Myanmar Text".into(),
        "Nirmala UI".into(),
        "Palatino Linotype".into(),
        "Segoe MDL2 Assets".into(),
        "Segoe Print".into(),
        "Segoe Script".into(),
        "Segoe UI".into(),
        "Segoe UI Historic".into(),
        "Segoe UI Symbol".into(),
        "Sitka".into(),
        "Sylfaen".into(),
        "Symbol".into(),
        "Tahoma".into(),
        "Times New Roman".into(),
        "Trebuchet MS".into(),
        "Verdana".into(),
        "Webdings".into(),
        "Wingdings".into(),
        "Yu Gothic".into(),
    ]
}

#[tauri::command]
async fn export_pandoc(
    input_path: String,
    output_path: String,
    to_format: String,
) -> Result<(), String> {
    let output = std::process::Command::new("pandoc")
        .arg(&input_path)
        .arg("-o")
        .arg(&output_path)
        .arg("--from=html")
        .arg(format!("--to={}", to_format))
        .arg("--standalone")
        .output()
        .map_err(|e| format!("Pandoc not found: {}. Install from https://pandoc.org/installing.html", e))?;

    if output.status.success() {
        Ok(())
    } else {
        Err(String::from_utf8_lossy(&output.stderr).into_owned())
    }
}

#[tauri::command]
async fn write_temp_html(content: String) -> Result<String, String> {
    let tmp = std::env::temp_dir().join("wordai_export.html");
    std::fs::write(&tmp, &content).map_err(|e| e.to_string())?;
    Ok(tmp.to_string_lossy().into_owned())
}

#[tauri::command]
async fn start_dragging(window: tauri::WebviewWindow) {
    let _ = window.start_dragging();
}

#[tauri::command]
async fn minimize_window(window: tauri::WebviewWindow) {
    let _ = window.minimize();
}

#[tauri::command]
async fn maximize_window(window: tauri::WebviewWindow) {
    if window.is_maximized().unwrap_or(false) {
        let _ = window.unmaximize();
    } else {
        let _ = window.maximize();
    }
}

#[tauri::command]
async fn close_window(window: tauri::WebviewWindow) {
    let _ = window.close();
}

#[tauri::command]
async fn is_maximized(window: tauri::WebviewWindow) -> bool {
    window.is_maximized().unwrap_or(false)
}

#[derive(serde::Serialize)]
pub struct ShellResult {
    pub stdout: String,
    pub stderr: String,
    pub exit_code: i32,
}

#[tauri::command]
async fn run_shell_command(command: String, cwd: String) -> Result<ShellResult, String> {
    let output = std::process::Command::new("cmd")
        .args(["/C", &command])
        .current_dir(if cwd.is_empty() { ".".to_string() } else { cwd })
        .output()
        .map_err(|e| e.to_string())?;
    Ok(ShellResult {
        stdout: String::from_utf8_lossy(&output.stdout).into_owned(),
        stderr: String::from_utf8_lossy(&output.stderr).into_owned(),
        exit_code: output.status.code().unwrap_or(-1),
    })
}

#[tauri::command]
async fn list_dir(path: String) -> Result<Vec<serde_json::Value>, String> {
    let entries = std::fs::read_dir(&path).map_err(|e| e.to_string())?;
    let mut result = Vec::new();
    for entry in entries.flatten() {
        let name = entry.file_name().to_string_lossy().into_owned();
        let is_dir = entry.file_type().map(|t| t.is_dir()).unwrap_or(false);
        let full_path = entry.path().to_string_lossy().into_owned();
        result.push(serde_json::json!({ "name": name, "path": full_path, "isDir": is_dir }));
    }
    result.sort_by(|a, b| {
        let a_dir = a["isDir"].as_bool().unwrap_or(false);
        let b_dir = b["isDir"].as_bool().unwrap_or(false);
        b_dir.cmp(&a_dir).then(a["name"].as_str().unwrap_or("").cmp(b["name"].as_str().unwrap_or("")))
    });
    Ok(result)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .setup(|_app| {
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            save_file,
            read_file,
            get_system_fonts,
            export_pandoc,
            write_temp_html,
            start_dragging,
            minimize_window,
            maximize_window,
            close_window,
            is_maximized,
            run_shell_command,
            list_dir,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
