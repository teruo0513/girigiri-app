// ===============================
// 現在時刻表示
// ===============================

function updateCurrentTime() {
    const now = new Date();

    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");

    document.getElementById("currentTime").textContent =
        `${hh}:${mm}`;
}

setInterval(updateCurrentTime, 1000);
updateCurrentTime();


// ===============================
// アラームフラグ
// ===============================

let leaveTime = "07:30";
let alarmPlayed = false;
let wakeAlarmPlayed = false;


// ===============================
// 出発カウントダウン
// ===============================

function updateCountdown() {

    const now = new Date();

    const [leaveH, leaveM] =
        leaveTime.split(":").map(Number);

    const leaveDate = new Date();

    leaveDate.setHours(leaveH);
    leaveDate.setMinutes(leaveM);
    leaveDate.setSeconds(0);

    const diff = leaveDate - now;

    if (diff <= 0) {

        document.getElementById("countdown").textContent =
            "出発時間です！";

        if (!alarmPlayed) {

            alarmPlayed = true;

            const alarm =
                document.getElementById("alarmSound");

            if (alarm) {
                alarm.currentTime = 0;
                alarm.play();
            }
        }

        return;
    }

    const h =
        String(Math.floor(diff / 1000 / 60 / 60))
        .padStart(2, "0");

    const m =
        String(Math.floor(diff / 1000 / 60) % 60)
        .padStart(2, "0");

    const s =
        String(Math.floor(diff / 1000) % 60)
        .padStart(2, "0");

    document.getElementById("countdown").textContent =
        `${h}:${m}:${s}`;
}

setInterval(updateCountdown, 1000);


// ===============================
// 起床時刻計算
// ===============================

function updateWakeTime() {

    const [h, m] =
        leaveTime.split(":").map(Number);

    let total = h * 60 + m;

    // 出発90分前
    total -= 90;

    if (total < 0) {
        total += 24 * 60;
    }

    const wakeH =
        String(Math.floor(total / 60))
        .padStart(2, "0");

    const wakeM =
        String(total % 60)
        .padStart(2, "0");

    document.getElementById("wakeTime").textContent =
        `${wakeH}:${wakeM}`;
}


// ===============================
// 起床アラーム
// ===============================

function checkWakeAlarm() {

    const now = new Date();

    const wakeText =
        document.getElementById("wakeTime").textContent;

    if (wakeText === "--:--") return;

    const [wakeH, wakeM] =
        wakeText.split(":").map(Number);

    const wakeDate = new Date();

    wakeDate.setHours(wakeH);
    wakeDate.setMinutes(wakeM);
    wakeDate.setSeconds(0);

    const diff = wakeDate - now;

    if (diff <= 0 && !wakeAlarmPlayed) {

        wakeAlarmPlayed = true;

        const alarm =
            document.getElementById("alarmSound");

        if (alarm) {
            alarm.currentTime = 0;
            alarm.play();
        }
    }
}

setInterval(checkWakeAlarm, 1000);


// ===============================
// 出発時刻設定
// ===============================

const leaveInput =
    document.getElementById("leaveInput");

const setLeaveBtn =
    document.getElementById("setLeaveBtn");

if (setLeaveBtn) {

    setLeaveBtn.addEventListener("click", () => {

        const newTime = leaveInput.value;

        if (!newTime) {
            alert("出発時刻を入力してください");
            return;
        }

        leaveTime = newTime;

        document.getElementById("leaveTime")
            .textContent = leaveTime;

        updateCountdown();
        updateWakeTime();

        saveData();
    });

}


// ===============================
// タスク追加
// ===============================

const taskInput =
    document.getElementById("taskInput");

const addTaskBtn =
    document.getElementById("addTaskBtn");

const taskList =
    document.querySelector(".task-list");

if (addTaskBtn) {

    addTaskBtn.addEventListener("click", () => {

        const taskName =
            taskInput.value.trim();

        if (!taskName) {
            alert("タスク名を入力してください");
            return;
        }

        createTask(taskName, false);

        taskInput.value = "";

        updateProgress();
        saveData();
    });

}


// ===============================
// タスク生成
// ===============================

function createTask(name, done) {

    const taskBtn =
        document.createElement("button");

    taskBtn.classList.add("task-btn");

    if (done) {
        taskBtn.classList.add("done");
    }

    taskBtn.textContent = name;

    taskBtn.addEventListener("click", () => {

        taskBtn.classList.toggle("done");

        updateProgress();
        saveData();
    });

    taskList.appendChild(taskBtn);
}


// ===============================
// 進捗計算
// ===============================

function updateProgress() {

    const allTasks =
        document.querySelectorAll(".task-btn");

    const doneTasks =
        document.querySelectorAll(".task-btn.done");

    const total = allTasks.length;
    const done = doneTasks.length;

    document.getElementById("totalCount")
        .textContent = total;

    document.getElementById("doneCount")
        .textContent = done;

    const percent =
        total === 0 ? 0 :
        (done / total) * 100;

    document.getElementById("progressFill")
        .style.width = percent + "%";
}


// ===============================
// 保存
// ===============================

function saveData() {

    const tasks = [];

    document
        .querySelectorAll(".task-btn")
        .forEach(btn => {

            tasks.push({
                name: btn.textContent,
                done: btn.classList.contains("done")
            });

        });

    localStorage.setItem(
        "giriData",
        JSON.stringify({
            leaveTime,
            tasks
        })
    );
}


// ===============================
// 読み込み
// ===============================

function loadData() {

    const saved =
        localStorage.getItem("giriData");

    if (!saved) return;

    const data = JSON.parse(saved);

    leaveTime = data.leaveTime || "07:30";

    document.getElementById("leaveTime")
        .textContent = leaveTime;

    taskList.innerHTML = "";

    data.tasks.forEach(task => {

        createTask(
            task.name,
            task.done
        );

    });

    updateProgress();
}


// ===============================
// 次の予定表示
// ===============================

function displayNextSchedule() {

    const saved =
        localStorage.getItem("giriSchedules");

    const area =
        document.getElementById("scheduleInfo");

    if (!saved) {
        area.innerHTML =
            "<p>予定がありません</p>";
        return;
    }

    let schedules =
        JSON.parse(saved);

    if (schedules.length === 0) {
        area.innerHTML =
            "<p>予定がありません</p>";
        return;
    }

    schedules.sort((a, b) => {

        const [ah, am] =
            a.start.split(":").map(Number);

        const [bh, bm] =
            b.start.split(":").map(Number);

        return (ah * 60 + am)
             - (bh * 60 + bm);
    });

    const next = schedules[0];

    area.innerHTML = `
        <p><strong>${next.name}</strong></p>
        <p>開始：${next.start}</p>
        <p>終了：${next.end}</p>
    `;

    leaveTime = next.end;

    document.getElementById("leaveTime")
        .textContent = leaveTime;

    updateWakeTime();
    updateCountdown();
}


// ===============================
// 初期化
// ===============================

window.addEventListener("load", () => {

    loadData();

    displayNextSchedule();

    updateWakeTime();

    updateCountdown();

    updateProgress();
});