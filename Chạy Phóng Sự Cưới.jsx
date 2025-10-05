#target photoshop

// ========== CINO Retoucher ==========
// Chạy action đơn & hàng loạt + lưu preset

var win = new Window("dialog", "CINO Retoucher", undefined, { closeButton: true });
win.orientation = "column";
win.alignChildren = ["fill", "top"];
win.spacing = 10;

// === Tiêu đề lớn ===
var title = win.add("statictext", undefined, " CINO Retoucher v2.0 ");
title.alignment = "center";
title.graphics.font = ScriptUI.newFont("Arial", "bold", 20); // chỉnh font và cỡ chữ


var scrollGroup = win.add("panel", undefined, "Danh sách Action");
scrollGroup.alignChildren = "left";
scrollGroup.orientation = "column";
scrollGroup.preferredSize.height = 250;

var modeGroup = win.add("group");
modeGroup.add("statictext", undefined, "Chế độ:");
var modeDropdown = modeGroup.add("dropdownlist", undefined, ["Ảnh đang mở", "Thư mục ảnh"]);
modeDropdown.selection = 0;

var progressText = win.add("statictext", undefined, "");

var actionRows = [];

function addActionRow(presetData) {
    var row = scrollGroup.add("group");
    row.orientation = "row";
    row.alignChildren = ["left", "center"];

    var setDropdown = row.add("dropdownlist", undefined, []);
    var actionDropdown = row.add("dropdownlist", undefined, []);
    var slider = row.add("slider", undefined, 100, 0, 100);
    slider.preferredSize.width = 100;
    var valueLabel = row.add("statictext", undefined, "100%");
    var removeBtn = row.add("button", undefined, "❌");

    var sets = getActionSets();
    for (var i = 0; i < sets.length; i++) {
        setDropdown.add("item", sets[i]);
    }

    function refreshActions(setName) {
        actionDropdown.removeAll();
        var actions = getActions(setName);
        for (var j = 0; j < actions.length; j++) {
            actionDropdown.add("item", actions[j]);
        }
        if (actions.length > 0) actionDropdown.selection = 0;
    }

    setDropdown.onChange = function () {
        if (setDropdown.selection) refreshActions(setDropdown.selection.text);
    };

    slider.onChanging = function () {
        valueLabel.text = Math.round(slider.value) + "%";
    };

    if (presetData && typeof presetData.set === "string") {
        var setIndex = -1;
        for (var k = 0; k < sets.length; k++) {
            if (sets[k] === presetData.set) {
                setIndex = k;
                break;
            }
        }
        if (setIndex >= 0) {
            setDropdown.selection = setIndex;
            refreshActions(presetData.set);
            var actions = getActions(presetData.set);
            var actionIndex = -1;
            for (var m = 0; m < actions.length; m++) {
                if (actions[m] === presetData.action) {
                    actionIndex = m;
                    break;
                }
            }
            if (actionIndex >= 0) actionDropdown.selection = actionIndex;
            slider.value = presetData.strength;
            valueLabel.text = presetData.strength + "%";
        }
    } else {
        if (sets.length > 0) {
            setDropdown.selection = 0;
            refreshActions(sets[0]);
        }
    }

    removeBtn.onClick = function () {
        row.parent.remove(row);
        actionRows = actionRows.filter(function (r) {
            return r.setDropdown !== setDropdown;
        });
        scrollGroup.layout.layout(true);
        win.layout.layout(true);
    };

    actionRows.push({
        setDropdown: setDropdown,
        actionDropdown: actionDropdown,
        slider: slider
    });
}

function getActionSets() {
    var sets = [];
    try {
        var index = 1;
        while (true) {
            var ref = new ActionReference();
            ref.putIndex(charIDToTypeID("ASet"), index++);
            var desc = executeActionGet(ref);
            sets.push(desc.getString(charIDToTypeID("Nm  ")));
        }
    } catch (e) {}
    return sets;
}

function getActions(setName) {
    var actions = [];
    try {
        var ref = new ActionReference();
        ref.putName(charIDToTypeID("ASet"), setName);
        var desc = executeActionGet(ref);

        var count = desc.getInteger(stringIDToTypeID("numberOfChildren"));
        for (var i = 1; i <= count; i++) {
            var actRef = new ActionReference();
            actRef.putIndex(charIDToTypeID("Actn"), i);
            actRef.putName(charIDToTypeID("ASet"), setName);
            var actDesc = executeActionGet(actRef);
            actions.push(actDesc.getString(charIDToTypeID("Nm  ")));
        }
    } catch (e) {
        alert("❌ Không thể lấy Action từ Set: " + setName + "\n" + e);
    }
    return actions;
}

var buttonGroup = win.add("group");
buttonGroup.orientation = "row";
var addButton = buttonGroup.add("button", undefined, "+ Thêm Action");
var savePresetBtn = buttonGroup.add("button", undefined, "💾 Lưu Preset");
var loadPresetBtn = buttonGroup.add("button", undefined, "📂 Tải Preset");

var runBtn = win.add("button", undefined, "🚀 Bắt đầu xử lý");
var cancelBtn = win.add("button", undefined, "❌ Hủy");

addActionRow();

addButton.onClick = function () {
    addActionRow();
    win.layout.layout(true);
};

savePresetBtn.onClick = function () {
    var f = File.saveDialog("Lưu preset", "*.json");
    if (!f) return;

    var data = [];
    for (var i = 0; i < actionRows.length; i++) {
        data.push({
            set: actionRows[i].setDropdown.selection.text,
            action: actionRows[i].actionDropdown.selection.text,
            strength: Math.round(actionRows[i].slider.value)
        });
    }

    f.open("w");
    f.write(data.toSource()); // dùng toSource thay vì JSON.stringify
    f.close();
    alert("✔ Đã lưu preset!");
};

loadPresetBtn.onClick = function () {
    var f = File.openDialog("Chọn preset", "*.json");
    if (!f) return;

    try {
        f.open("r");
        var content = f.read();
        f.close();

        var data = eval(content); // JSON không hỗ trợ trong ExtendScript cũ

        while (scrollGroup.children.length > 0) {
            scrollGroup.remove(scrollGroup.children[0]);
        }
        actionRows = [];

        for (var i = 0; i < data.length; i++) {
            addActionRow(data[i]);
        }

        win.layout.layout(true);
        alert("✔ Đã tải preset!");

    } catch (e) {
        alert("❌ Lỗi khi load preset: " + e.message);
    }
};

runBtn.onClick = function () {
    if (actionRows.length === 0) {
        alert("⚠️ Chưa có action nào được thêm!");
        return;
    }

    var isBatch = modeDropdown.selection.index === 1;

    if (isBatch) {
        var folder = Folder.selectDialog("Chọn thư mục ảnh");
        if (!folder) return;

        var files = folder.getFiles(function (f) {
            return f instanceof File && /\.(jpg|jpeg|png|tif|tiff|psd)$/i.test(f.name);
        });

        if (files.length === 0) {
            alert("📂 Thư mục không có ảnh phù hợp!");
            return;
        }

        var outputFolder = new Folder(folder + "/output");
        if (!outputFolder.exists) outputFolder.create();

        for (var i = 0; i < files.length; i++) {
            var doc = open(files[i]);

            for (var j = 0; j < actionRows.length; j++) {
                try {
                    var set = actionRows[j].setDropdown.selection.text;
                    var action = actionRows[j].actionDropdown.selection.text;
                    // Sao chép layer, chạy action trên bản sao, rồi chỉnh opacity
var originalLayer = app.activeDocument.activeLayer;
var duplicated = originalLayer.duplicate();
app.activeDocument.activeLayer = duplicated;
app.doAction(action, set);

// Gán opacity theo mức độ
try {
    duplicated.opacity = actionRows[j].slider.value;
} catch (e) {
    alert("❌ Không thể đặt opacity cho action: " + action);
}

// Gộp layer lại nếu muốn (tuỳ chọn, có thể bỏ nếu giữ nguyên)
app.activeDocument.activeLayer.merge();

                } catch (e) {
                    alert("❌ Lỗi action: " + action + " - file: " + files[i].name);
                }
            }

            var saveFile = new File(outputFolder + "/" + files[i].name);
            var opts = new JPEGSaveOptions();
            opts.quality = 12;
            doc.saveAs(saveFile, opts, true);
            doc.close(SaveOptions.DONOTSAVECHANGES);

            win.text = "Đang xử lý: " + (i + 1) + "/" + files.length;
            win.update();
        }

        alert("🎉 Đã xử lý " + files.length + " ảnh!");
        win.text = "CINO v2 Retoucher";
        win.close();

    } else {
        if (!app.documents.length) {
            alert("⚠️ Không có ảnh nào đang mở!");
            return;
        }

        progressText.text = "Đang xử lý ảnh...";
        for (var j = 0; j < actionRows.length; j++) {
            try {
                var set = actionRows[j].setDropdown.selection.text;
                var action = actionRows[j].actionDropdown.selection.text;
                // Sao chép layer, chạy action trên bản sao, rồi chỉnh opacity
var originalLayer = app.activeDocument.activeLayer;
var duplicated = originalLayer.duplicate();
app.activeDocument.activeLayer = duplicated;
app.doAction(action, set);

// Gán opacity theo mức độ
try {
    duplicated.opacity = actionRows[j].slider.value;
} catch (e) {
    alert("❌ Không thể đặt opacity cho action: " + action);
}

// Gộp layer lại nếu muốn (tuỳ chọn, có thể bỏ nếu giữ nguyên)
app.activeDocument.activeLayer.merge();

                progressText.text = "Đã chạy: " + (j + 1) + "/" + actionRows.length;
                win.update();
            } catch (e) {
                alert("❌ Lỗi action: " + action);
            }
        }
        progressText.text = "✔ Xong!";
        alert("✔ Đã xử lý ảnh đang mở!");
        win.close();
    }
};

cancelBtn.onClick = function () {
    win.close();
};

win.center();
win.show();