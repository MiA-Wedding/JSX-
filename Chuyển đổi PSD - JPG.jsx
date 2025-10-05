#target photoshop

// ===== CINO Convert Tool =====
var win = new Window("dialog", "CINO-Convert PSD → JPG", undefined, {closeButton: true});
win.orientation = "column";
win.alignChildren = "fill";
win.spacing = 10;
win.margins = 16;

// Tiêu đề
var titleGroup = win.add("group");
titleGroup.alignment = "center";
var titleText = titleGroup.add("statictext", undefined, "CINO-Convert PSD → JPG");
titleText.graphics.font = ScriptUI.newFont("Arial", "Bold", 18);
titleText.alignment = "center";

// Nhóm chọn thư mục gốc
var folderGroup = win.add("group");
folderGroup.orientation = "row";
folderGroup.alignment = "fill";
folderGroup.add("statictext", undefined, "📂 Duyệt thư mục PSD:");
var folderInput = folderGroup.add("edittext", undefined, "");
folderInput.characters = 30;
var browseBtn = folderGroup.add("button", undefined, "Browse...");

// Checkbox tự tạo thư mục con
var autoFolderCheckbox = win.add("checkbox", undefined, "Tự động tạo thư mục trong thư mục gốc");
autoFolderCheckbox.value = true;

// Nút bắt đầu và tiến trình
var btnGroup = win.add("group");
btnGroup.alignment = "center";
var startBtn = btnGroup.add("button", undefined, "🚀 Bắt đầu chuyển đổi", {name: "ok"});

// ===== Chức năng duyệt thư mục =====
browseBtn.onClick = function () {
    var folder = Folder.selectDialog("Chọn thư mục chứa file PSD");
    if (folder) folderInput.text = folder.fsName;
};

// ===== Chức năng nút BẮT ĐẦU =====
startBtn.onClick = function () {
    var inputFolder = new Folder(folderInput.text);
    if (!inputFolder.exists) {
        alert("⚠️ Không tìm thấy thư mục!");
        return;
    }

    var psdFiles = inputFolder.getFiles("*.psd");
    if (psdFiles.length === 0) {
        alert("📭 Không tìm thấy file PSD nào trong thư mục.");
        return;
    }

    var outputFolder = autoFolderCheckbox.value
        ? new Folder(inputFolder.fsName + "/CINOconvert")
        : inputFolder;

    if (!outputFolder.exists) outputFolder.create();

    // ===== Hiện bảng tiến trình =====
    var progressWin = new Window("palette", "Đang chuyển đổi...", undefined, {closeButton: false});
    progressWin.alignChildren = "fill";
    var progressText = progressWin.add("statictext", undefined, "Chuẩn bị...");
    progressWin.show();

    for (var i = 0; i < psdFiles.length; i++) {
        var doc = open(psdFiles[i]);

        var saveFile = new File(outputFolder.fsName + "/" + decodeURI(doc.name).replace(/\.[^\.]+$/, "") + ".jpg");

        var jpgOpts = new JPEGSaveOptions();
        jpgOpts.quality = 12;
        doc.flatten();
        doc.saveAs(saveFile, jpgOpts, true);
        doc.close(SaveOptions.DONOTSAVECHANGES);

        var percent = Math.round(((i + 1) / psdFiles.length) * 100);
        progressText.text = "Đang thực hiện: " + percent + "%";
        progressWin.update();
    }

    progressWin.close();
    alert("✅ CHUYỂN ĐỔI HOÀN TẤT");
    win.close();
};

// ===== Hiển thị giao diện =====
win.center();
win.show();
