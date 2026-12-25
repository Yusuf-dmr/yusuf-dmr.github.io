// 1. Sekme Geçişleri
const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");

tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");

        tabButtons.forEach((b) => b.classList.remove("active"));
        tabContents.forEach((c) => c.classList.remove("active"));

        btn.classList.add("active");
        document.getElementById(target).classList.add("active");
    });
});

// 2. Takvim İşlemleri
const monthYearEl = document.getElementById("monthYear");
const calendarDaysEl = document.getElementById("calendarDays");
const selectedInfoEl = document.getElementById("selectedInfo");
const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");

const months = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
];

// Dolu günlerini buraya "YYYY-AA-GG" formatında ekleyebilirsin
const busyDates = [
    "2026-12-25",
    "2026-12-26",
    "2026-12-29",
    "2026-12-30",
    "2027-01-04",
    "2027-01-07"
];

let currentDate = new Date();

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    monthYearEl.textContent = `${months[month]} ${year}`;
    calendarDaysEl.innerHTML = "";

    let firstDay = new Date(year, month, 1).getDay();
    firstDay = firstDay === 0 ? 6 : firstDay - 1;

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    for (let i = 0; i < firstDay; i++) {
        const emptyDiv = document.createElement("div");
        emptyDiv.classList.add("day", "empty");
        calendarDaysEl.appendChild(emptyDiv);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dayDiv = document.createElement("div");
        dayDiv.classList.add("day");
        dayDiv.textContent = day;

        const formattedDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const isBusy = busyDates.includes(formattedDate);

        dayDiv.classList.add(isBusy ? "busy" : "free");

        if (
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
        ) {
            dayDiv.classList.add("today");
        }

        dayDiv.addEventListener("click", () => {
            const statusText = isBusy ? "Bu gün DOLU." : "Bu gün BOŞ.";
            selectedInfoEl.textContent = `${day} ${months[month]} ${year}: ${statusText}`;
        });

        calendarDaysEl.appendChild(dayDiv);
    }
}

prevMonthBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
});

nextMonthBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
});

renderCalendar();

// 3. Plan & Notlar (Tarayıcı Hafızası / localStorage)
const planForm = document.getElementById("planForm");
const planDateInput = document.getElementById("planDate");
const planTimeInput = document.getElementById("planTime");
const planTextInput = document.getElementById("planText");
const charCountEl = document.getElementById("charCount");
const planListEl = document.getElementById("planList");

let plans = JSON.parse(localStorage.getItem("yusuf_plans")) || [];

planTextInput.addEventListener("input", () => {
    charCountEl.textContent = planTextInput.value.length;
});

function savePlans() {
    localStorage.setItem("yusuf_plans", JSON.stringify(plans));
}

function formatDateTR(dateStr) {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split("-");
    return `${d}.${m}.${y}`;
}

function renderPlans() {
    planListEl.innerHTML = "";

    if (plans.length === 0) {
        planListEl.innerHTML = `<p class="empty-msg">Henüz kayıtlı bir plan yok.</p>`;
        return;
    }

    plans.forEach((plan, index) => {
        const item = document.createElement("div");
        item.className = `plan-item ${plan.done ? "done" : ""}`;

        item.innerHTML = `
            <div>
                <div class="plan-meta">${formatDateTR(plan.date)} • ${plan.time}</div>
                <div class="plan-desc">${escapeHTML(plan.text)}</div>
            </div>
            <div class="plan-actions">
                <button class="small-btn done-btn" onclick="togglePlan(${index})">
                    ${plan.done ? "Geri Al" : "Tamam"}
                </button>
                <button class="small-btn delete-btn" onclick="deletePlan(${index})">Sil</button>
            </div>
        `;

        planListEl.appendChild(item);
    });
}

function escapeHTML(str) {
    return str.replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

window.togglePlan = function(index) {
    plans[index].done = !plans[index].done;
    savePlans();
    renderPlans();
};

window.deletePlan = function(index) {
    plans.splice(index, 1);
    savePlans();
    renderPlans();
};

planForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const newPlan = {
        date: planDateInput.value,
        time: planTimeInput.value,
        text: planTextInput.value.trim(),
        done: false
    };

    if (!newPlan.text) return;

    plans.unshift(newPlan);
    savePlans();
    renderPlans();

    planForm.reset();
    charCountEl.textContent = "0";
});

renderPlans();
