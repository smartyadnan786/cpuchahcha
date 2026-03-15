let processCount = 1;

function addProcess() {
    processCount++;
    const table = document.getElementById("input-table").getElementsByTagName('tbody')[0];
    const row = table.insertRow();
    row.innerHTML = `
        <td>P${processCount}</td>
        <td><input type="number" class="at" value="0"></td>
        <td><input type="number" class="bt" value="1"></td>
        <td><button onclick="this.parentElement.parentElement.remove()" style="background:red">Delete</button></td>
    `;
}

function calculate() {
    const algo = document.getElementById("algo").value;
    const rows = document.querySelectorAll("#input-table tbody tr");
    let processes = [];

    rows.forEach((row, index) => {
        processes.push({
            id: row.cells[0].innerText,
            at: parseInt(row.querySelector(".at").value),
            bt: parseInt(row.querySelector(".bt").value)
        });
    });

    let results = [];
    if (algo === "FCFS") {
        results = solveFCFS(processes);
    } else if (algo === "SJF") {
        results = solveSJF(processes);
    }

    displayResults(results);
}

function solveFCFS(procs) {
    // Sort by Arrival Time
    procs.sort((a, b) => a.at - b.at);
    
    let currentTime = 0;
    return procs.map(p => {
        const start = Math.max(currentTime, p.at);
        const ct = start + p.bt;
        const tat = ct - p.at;
        const wt = tat - p.bt;
        currentTime = ct;
        return { ...p, ct, tat, wt, start };
    });
}

function solveSJF(procs) {
    let n = procs.length;
    let completed = 0, currentTime = 0;
    let results = [];
    let isCompleted = new Array(n).fill(false);

    while (completed !== n) {
        let idx = -1;
        let minBT = Infinity;

        for (let i = 0; i < n; i++) {
            if (procs[i].at <= currentTime && !isCompleted[i] && procs[i].bt < minBT) {
                minBT = procs[i].bt;
                idx = i;
            }
        }

        if (idx !== -1) {
            const start = currentTime;
            results.push({
                ...procs[idx],
                start: start,
                ct: currentTime + procs[idx].bt,
                tat: (currentTime + procs[idx].bt) - procs[idx].at,
                wt: ((currentTime + procs[idx].bt) - procs[idx].at) - procs[idx].bt
            });
            currentTime += procs[idx].bt;
            isCompleted[idx] = true;
            completed++;
        } else {
            currentTime++;
        }
    }
    return results;
}

function displayResults(results) {
    document.getElementById("output-section").style.display = "block";
    const tbody = document.getElementById("result-body");
    const ganttChart = document.getElementById("gantt-chart");
    const ganttTimeline = document.getElementById("gantt-timeline");
    
    tbody.innerHTML = "";
    ganttChart.innerHTML = "";
    ganttTimeline.innerHTML = "";

    let totalTAT = 0, totalWT = 0;
    const colors = ["#ff5733", "#33ff57", "#3357ff", "#f333ff", "#ff33a1", "#33fff3"];

    results.forEach((p, i) => {
        // Table Update
        tbody.innerHTML += `<tr><td>${p.id}</td><td>${p.at}</td><td>${p.bt}</td><td>${p.ct}</td><td>${p.tat}</td><td>${p.wt}</td></tr>`;
        totalTAT += p.tat;
        totalWT += p.wt;

        // Gantt Chart Update
        const block = document.createElement("div");
        block.className = "gantt-block";
        block.style.width = (p.bt * 30) + "px"; // Scale factor
        block.style.backgroundColor = colors[i % colors.length];
        block.innerText = p.id;
        ganttChart.appendChild(block);

        // Timeline Update
        if (i === 0) createTimeMark(0, 0);
        createTimeMark(p.ct, (p.ct * 30));
    });

    document.getElementById("averages").innerText = 
        `Average Turnaround Time: ${(totalTAT / results.length).toFixed(2)} | Average Waiting Time: ${(totalWT / results.length).toFixed(2)}`;
}

function createTimeMark(time, left) {
    const mark = document.createElement("div");
    mark.className = "time-mark";
    mark.style.left = left + "px";
    mark.innerText = time;
    document.getElementById("gantt-timeline").appendChild(mark);
}
