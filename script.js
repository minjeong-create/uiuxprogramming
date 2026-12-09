
const serviceName = "study";
const storageKey = "studymate-records-v1";

let isSubscribed = false;
let submitCount = 0;

function makeSubscribeMessage(email, subscribe) {
    if (subscribe == true) {
        return email + "로 구독이 완료되었습니다.";
    }

    return "이메일을 입력한 뒤 신청해주세요.";
}

const subscribeForm = document.querySelector("#subscribe-form");
const emailInput = document.querySelector("#email");
const subscribeButton = document.querySelector("#subscribeButton");
const subscribeMessage = document.querySelector("#subscribeMessage");

function handleSubscribe(event) {
    event.preventDefault();

    const subscribeEmail = emailInput.value.trim();

    if (subscribeEmail === "") {
        subscribeMessage.textContent =
            "학습 소식 구독을 신청하시려면 이메일을 입력해주세요.";
        emailInput.focus();
        return;
    }

    isSubscribed = true;
    submitCount += 1;

    subscribeMessage.textContent =
        makeSubscribeMessage(subscribeEmail, isSubscribed);

    subscribeMessage.classList.add("is-success");

    subscribeButton.textContent = "구독 완료";
    subscribeButton.disabled = true;
}

subscribeForm.addEventListener("submit", handleSubscribe);

const themeButton = document.querySelector("#themeButton");
const navLinks = document.querySelectorAll(".main-nav a");
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");
const filterButtons = document.querySelectorAll(".filter-button");
let currentFilter = "all";
const nicknameInput = document.querySelector("#nickname");
const nicknameCount = document.querySelector("#nicknameCount");
const agreeCheck = document.querySelector("#agreeCheck");
const agreeMessage = document.querySelector("#agreeMessage");
const startButton = document.querySelector("#startButton");

function handleThemeClick(event) {
    const isDark = document.body.classList.toggle("dark");

    themeButton.textContent = isDark ? "라이트 모드로 변경" : "다크 모드로 변경";
}

themeButton.addEventListener("click", handleThemeClick);

function handleNicknameInput(event) {
    const maxLength = nicknameInput.maxLength;
    const currentLength = Math.min(nicknameInput.value.length, maxLength);

    nicknameCount.textContent = currentLength + " / " + maxLength;
}

nicknameInput.addEventListener("input", handleNicknameInput);

function handleAgreeChange() {
    const agreed = agreeCheck.checked;

    startButton.disabled = !agreed;
    agreeMessage.textContent = agreed
        ? "학습 시작하기"
        : "시작하려면 약관에 동의해야 합니다.";

    if (agreed) {
        agreeMessage.classList.add("is-ready");
    } else {
        agreeMessage.classList.remove("is-ready");
    }
}

agreeCheck.addEventListener("change", handleAgreeChange);

const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

function resetTabsAndPanels() {
    tabs.forEach(function(tab) {
        tab.classList.remove("is-active");
        tab.setAttribute("aria-selected", "false");
    });

    panels.forEach(function(panel) {
        panel.classList.remove("is-active");
        panel.hidden = true;
    });
}

function activateTab(clickedTab) {
    const targetSelector = "#" + clickedTab.dataset.target;
    const targetPanel = document.querySelector(targetSelector);

    clickedTab.classList.add("is-active");
    clickedTab.setAttribute("aria-selected", "true");

    targetPanel.classList.add("is-active");
    targetPanel.hidden = false;
}

function handleTabClick(event) {
    resetTabsAndPanels();
    activateTab(event.currentTarget);
}

tabs.forEach(function(tab) {
    tab.addEventListener("click", handleTabClick);
});

const trainingFlow = document.querySelector("#training-flow");
const flowSteps = trainingFlow.querySelectorAll(".step");
const progressItems = trainingFlow.querySelectorAll(".progress__item");
const titleInput = document.querySelector("#studentName");
const titleField = document.querySelector("#title-field");
const titleHelp = document.querySelector("#title-help");
const titleCount = document.querySelector("#title-count");
const titleError = document.querySelector("#title-error");
const titleNext = document.querySelector("#title-next");
const durationRange = document.querySelector("#duration-range");
const durationValue = document.querySelector("#duration-value");
const qnaOption = document.querySelector("#qna-option");
const qnaOptions = document.querySelector("#qna-options");
const qnaCountInputs = [...document.querySelectorAll('input[name="qna-count"]')];
const optionPrev = document.querySelector("#option-prev");
const optionNext = document.querySelector("#option-next");
const summaryPrev = document.querySelector("#summary-prev");
const finishButton = document.querySelector("#finish-button");
const form = document.querySelector("#plan-form");
const saveButton = document.querySelector("#finish-button");
const submitStatus = document.querySelector("#submit-status");
const forceSaveFailure = new URLSearchParams(location.search).has("save-error");
const restartButton = document.querySelector("#restart-button");
const summaryTitle = document.querySelector("#summary-title");
const summaryDuration = document.querySelector("#summary-duration");
const summaryQna = document.querySelector("#summary-qna");
const durationValues = ["3", "5", "10"];

const formData = {
    title: "",
    duration: "5",
    qna: false,
    qnaCount: "2"
};

const draftKey = "studymate-plan-draft-v1";
const draftStatus = document.querySelector("#draft-status");
const draftDiscard = document.querySelector("#draft-discard");


function getDraftValues() {
    const selectedCount = qnaCountInputs.find(
        (input) => input.checked
    );

    const durationIndex = Number(durationRange.value);
    const duration = durationValues[durationIndex] || "5";

    return {
        ...formData,
        title: titleInput.value,
        duration: duration,
        qna: qnaOption.checked,
        qnaCount: selectedCount
            ? selectedCount.value
            : formData.qnaCount,
        step: [...flowSteps].findIndex((step) => !step.hidden)
    };
}


function hasDraftInput(draft) {
    return Boolean(
        draft.title ||
        draft.duration !== "5" ||
        draft.qna
    );
}

function saveDraft() {
    const draft = getDraftValues();

    if (!hasDraftInput(draft)) {
        clearDraft();
        return;
    }

    try {
        sessionStorage.setItem(draftKey, JSON.stringify(draft));

        const savedMessage = "작성 내용을 임시 보관했어요.";

        if (draftStatus.textContent !== savedMessage) {
            draftStatus.textContent = savedMessage;
        }
    } catch {
        draftStatus.textContent =
            "작성 내용을 임시 보관하지 못했어요. 새로고침하면 작성 내용이 사라질 수 있어요.";
    }
}

form.addEventListener("input", saveDraft);
form.addEventListener("change", saveDraft);

function readDraft() {
    try {
        const draft = JSON.parse(sessionStorage.getItem(draftKey));

        if (!draft || typeof draft.title !== "string") {
            return null;
        }

        return draft;
    } catch {
        return null;
    }
}

function restoreDraft() {
    const draft = readDraft();
    if (!draft) return;

    titleInput.value = draft.title.slice(0, 60);
    updateTitleExperience();

        const duration = ["3", "5", "10"].includes(draft.duration)
        ? draft.duration : "5";

    durationRange.value = durationValues.indexOf(duration);
    durationValue.value = duration + "시간";

    qnaOption.checked = draft.qna === true;

    const count = ["1", "2", "3"].includes(draft.qnaCount)
        ? draft.qnaCount : "2";

    const countInput = qnaCountInputs.find(
        (input) => input.value === count
    );

    if (countInput) countInput.checked = true;

    formData.title = titleInput.value.trim();
    formData.duration = duration;
    formData.qna = qnaOption.checked;
    formData.qnaCount = count;

    syncQnaFields();

    const validStep = Number.isInteger(draft.step)
        && draft.step >= 0 && draft.step <= 2;

    const step = validStep && titleInput.value.trim().length >= 2
        ? draft.step : 0;

    if (step === 2) {
        summaryTitle.textContent = formData.title;
        summaryDuration.textContent = formData.duration + "시간";
        summaryQna.textContent = formData.qna
            ? formData.qnaCount + "개 포함"
            : "미포함";
    }

    showStep(step);

    draftStatus.textContent =
        `작성 내용을 불러왔어요. ${step + 1}단계부터 이어서 작성하세요.`;

    draftDiscard.hidden = false;
}
restoreDraft();

function clearDraft() {
    try {
        sessionStorage.removeItem(draftKey);
    } catch {
    }

    draftDiscard.hidden = true;
    draftStatus.textContent = "";
}

draftDiscard.addEventListener("click", () => {
    if (form.getAttribute("aria-busy") === "true") return;

    clearDraft();
    form.reset();
    syncQnaFields();

    formData.title = "";
    formData.duration = "5";
    formData.qna = false;
    formData.qnaCount = "2";

    titleInput.value = "";
    clearTitleError();
    updateTitleExperience();

    durationValue.value = "5시간";

    summaryTitle.textContent = "";
    summaryDuration.textContent = "";
    summaryQna.textContent = "";

    showStep(0);
    draftStatus.textContent = "처음부터 입력할 수 있어요.";
    titleInput.focus();
});

function readStudyRecords() {
    try {
        const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");

        if (!Array.isArray(stored)) return [];

        return stored.filter(function(record) {
            return record && typeof record.title === "string";
        }).map(function(record, index) {
            return {
                id: record.id || "record-" + Date.now() + "-" + index,
                createdAt: record.createdAt || new Date().toISOString(),
                title: record.title,
                duration: ["3", "5", "10"].includes(record.duration)
                    ? record.duration : "5",
                qna: record.qna === true,
                qnaCount: ["1", "2", "3"].includes(record.qnaCount)
                    ? record.qnaCount : "2",
                completed: record.completed === true,
                cancelled: record.cancelled === true
            };
        });
    } catch {
        return [];
    }
}


const studyRecords = readStudyRecords();

function saveStudyRecords() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(studyRecords));
        return true;
    } catch {
        return false;
    }
}

function showStep(index) {
    flowSteps.forEach((step, i) => {
        step.hidden = i !== index;
    });

    progressItems.forEach((item, i) => {
        item.classList.toggle("is-active", i === index);
    });

    const heading = flowSteps[index].querySelector("h3");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });

    if (index <= 2) saveDraft();
}

const recordsList = document.querySelector("#records-list");
const recordsMessage = document.querySelector("#records-message");
const emptyState = document.querySelector("#empty-state");
const emptyAction = emptyState.querySelector("a");



function createStudyRecordCard(record, index) {
    const item = document.createElement("li");
    item.className = record.cancelled
        ? "plan-card is-cancelled"
        : "plan-card";

    const icon = document.createElement("span");
    icon.className = "plan-card-icon";
    icon.textContent = "↗";
    icon.setAttribute("aria-hidden", "true");

    const top = document.createElement("div");
    top.className = "plan-card-top";

    const state = document.createElement("span");
    state.className = "plan-state";
    state.textContent = record.cancelled
        ? "취소됨"
        : record.completed ? "완료됨" : "저장됨";

    top.append(state);

    const date = new Date(record.createdAt);

    if (!Number.isNaN(date.getTime())) {
        const time = document.createElement("time");
        time.className = "plan-date";
        time.textContent = new Intl.DateTimeFormat("ko-KR", {
            year: "numeric",
            month: "long",
            day: "numeric"
        }).format(date);
        time.dateTime = date.toISOString();
        top.append(time);
    }

    const recordTitle = document.createElement("h3");
    recordTitle.className = "plan-title";
    recordTitle.textContent = "기록 " + (index + 1);

    const title = document.createElement("p");
    title.className = "plan-meta";
    title.textContent = "학습자: " + record.title;

    const duration = document.createElement("p");
    duration.className = "plan-meta";
    duration.textContent = "학습 시간: " + record.duration + "시간";

    const qna = document.createElement("p");
    qna.className = "plan-meta";
    qna.textContent = record.qna
        ? "질문 설정: " + record.qnaCount + "개 포함"
        : "질문 설정: 미포함";

    const status = document.createElement("p");
    status.className = "plan-meta";
    status.textContent = record.cancelled
        ? "계획 상태: 취소됨"
        : record.completed
            ? "학습 상태: 완료"
            : "학습 상태: 진행 전";

    const actions = document.createElement("div");
    actions.className = "plan-actions";

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "button button-secondary";
    openButton.textContent = "내용 보기";
    openButton.dataset.action = "open";
    openButton.dataset.id = record.id;

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "button button-text";
    toggleButton.textContent = record.cancelled
        ? "취소 되돌리기"
        : "계획 취소하기";
    toggleButton.dataset.action = "toggle";
    toggleButton.dataset.id = record.id;

    const completeButton = document.createElement("button");
    completeButton.type = "button";
    completeButton.className = "button button-text";
    completeButton.textContent = record.completed
        ? "완료 취소"
        : "학습 완료";

    completeButton.disabled = record.cancelled;

    const detail = document.createElement("div");
    detail.className = "plan-details";
    detail.hidden = true;
    detail.append(title, duration, qna, status);

    openButton.addEventListener("click", function() {
        detail.hidden = !detail.hidden;
        openButton.textContent = detail.hidden ? "내용 보기" : "내용 닫기";
    });

    toggleButton.addEventListener("click", function() {
        record.cancelled = !record.cancelled;
        saveStudyRecords();
        showStudyRecords();
    });

    completeButton.addEventListener("click", function() {
        record.completed = !record.completed;
        saveStudyRecords();
        showStudyRecords();
    });

    actions.append(openButton, toggleButton, completeButton);
    item.append(top, icon, recordTitle, detail, actions);

    return item;
}

function showStudyRecords() {
    const visibleRecords = getVisibleStudyRecords();

    recordsList.innerHTML = "";

    if (visibleRecords.length === 0) {
    emptyState.hidden = false;
    emptyAction.hidden = false;
    emptyAction.textContent = studyRecords.length > 0
        ? "전체 보기"
        : "계획 만들러 가기";
    emptyAction.href = studyRecords.length > 0
        ? "#records-list"
        : "#event-practice";

    if (studyRecords.length === 0) {
        recordsMessage.textContent = "아직 등록된 학습 기록이 없습니다.";
    } else {
        recordsMessage.textContent = "선택한 상태의 학습 기록이 없습니다. 다른 상태를 선택해 보세요.";
    }
    return;
}

emptyState.hidden = true;

    recordsMessage.textContent = "나의 학습 기록을 확인해 보세요.";

for (let i = 0; i < visibleRecords.length; i++) {
    const record = visibleRecords[i];
    const card = createStudyRecordCard(record, i);
    recordsList.appendChild(card);
}

}

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        filterButtons.forEach((item) => {
            const selected = item === button;
            item.classList.toggle("is-active", selected);
            item.setAttribute("aria-pressed", String(selected));
        });

        showStudyRecords();

        const count = getVisibleStudyRecords().length;
        const filterName = button.textContent.trim();

        recordsMessage.textContent = count > 0
        ? `${filterName} 기록 ${count}개가 표시됩니다.`
        : `${filterName} 기록이 없습니다. 다른 상태를 선택해 보세요.`;
        });
});

emptyAction.addEventListener("click", (event) => {
    if (currentFilter === "all") return;

    event.preventDefault();

    const allButton = document.querySelector('[data-filter="all"]');
    allButton.click();
    allButton.focus();
});

function updateCurrentNav() {
  const currentHash = window.location.hash;

  navLinks.forEach((link) => {
    const current = currentHash
      ? link.getAttribute("href") === currentHash
      : link === navLinks[0];

    link.classList.toggle("is-current", current);

    if (current) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  const currentLink = document.querySelector('.main-nav a[aria-current="location"]');
  const pageName = currentLink ? currentLink.textContent.trim() : "홈";
  document.title = pageName + " | StudyMate";
}


window.addEventListener("hashchange", updateCurrentNav);
updateCurrentNav();

menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");

    menuToggle.textContent = isOpen ? "메뉴 닫기" : "메뉴 열기";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !mainNav.classList.contains("is-open")) return;

  mainNav.classList.remove("is-open");
  menuToggle.textContent = "메뉴 열기";
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.focus();
});

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        const opensRecords =
            link.getAttribute("href") === "#records-list";

        if (opensRecords) {
            trainingFlow.hidden = false;
            showStep(3);

            window.requestAnimationFrame(() => {
                recordsList.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            });
        }

        mainNav.classList.remove("is-open");
        menuToggle.textContent = "메뉴 열기";
        menuToggle.setAttribute("aria-expanded", "false");
    });
});

function getVisibleStudyRecords() {
    return studyRecords.filter((record) => {
        if (currentFilter === "all") return true;
        if (currentFilter === "cancelled") return record.cancelled;
        if (record.cancelled) return false;
        if (currentFilter === "completed") return record.completed;
        return !record.completed;
    });
}


const infoDialog = document.querySelector("#infoDialog");
const infoCancel = document.querySelector("#info-close");
const infoConfirm = document.querySelector("#info-confirm");

function revokeinfoAgreement() {
    agreeCheck.checked = false;
    trainingFlow.hidden = true;
    handleAgreeChange();
    agreeCheck.focus();
}

startButton.addEventListener("click", () => {
    if (!agreeCheck.checked) return;
    infoDialog.showModal();
});

infoCancel.addEventListener("click", () => {
    infoDialog.close();
    revokeinfoAgreement();
});

infoDialog.addEventListener("cancel", revokeinfoAgreement);

infoConfirm.addEventListener("click", () => {
    if (!agreeCheck.checked) return;

    infoDialog.close();
    trainingFlow.hidden = false;
    showStep(0);

    if (!validateTitle()) {
        titleInput.focus();
    }

    trainingFlow.scrollIntoView({ behavior: "smooth" });
});

function showTitleError(message) {
    titleInput.setAttribute("aria-invalid", "true");
    titleError.textContent = message;
    titleField.classList.remove("is-valid");
    titleField.classList.add("has-error");
    return false;
}

function clearTitleError() {
    titleInput.removeAttribute("aria-invalid");
    titleError.textContent = "";
    titleField.classList.remove("has-error");
    updateTitleExperience();
}

function validateTitle() {
    const title = titleInput.value.trim();

    if (!title) {
        return showTitleError("학습자 이름을 입력해 주세요.");
    }

    if (title.length < 2) {
        return showTitleError("학습자 이름을 2자 이상 입력해 주세요.");
    }

    clearTitleError();
    formData.title = title;
    return true;
}

function updateTitleExperience() {
    const length = titleInput.value.length;
    const enough = titleInput.value.trim().length >= 2;
    const invalid = titleInput.getAttribute("aria-invalid") === "true";

    titleCount.textContent = `${length} / 60자`;
    titleField.classList.toggle("is-valid", enough && !invalid);

    if (!invalid) {
        titleHelp.textContent = enough
            ? "입력 조건을 충족했습니다."
            : "학습자 이름을 2자 이상 입력해 주세요.";
    }
}

titleInput.addEventListener("input", () => {
    updateTitleExperience();

    if (titleInput.getAttribute("aria-invalid") === "true") {
        validateTitle();
    }
});

updateTitleExperience();

titleNext.addEventListener("click", () => {
    if (!validateTitle()) return;
    showStep(1);
});

durationRange.addEventListener("input", () => {
    durationValue.value = durationValues[durationRange.value] + "시간";
});

function syncQnaFields() {
  const open = qnaOption.checked;
  qnaOption.setAttribute("aria-expanded", String(open));
  qnaOptions.hidden = !open;
  qnaCountInputs.forEach((input) => {
    input.disabled = !open;
  });
}

qnaOption.addEventListener("change", syncQnaFields);
syncQnaFields();

optionPrev.addEventListener("click", () => {
    showStep(0);
});

optionNext.addEventListener("click", () => {
    formData.duration = durationValues[durationRange.value];
    formData.qna = qnaOption.checked;

    const count = document.querySelector('input[name="qna-count"]:checked');

    if (count) {
        formData.qnaCount = count.value;
    }

    summaryTitle.textContent = formData.title;
    summaryDuration.textContent = formData.duration + "시간";
    summaryQna.textContent = formData.qna
        ? formData.qnaCount + "개 포함"
        : "미포함";

    showStep(2);
});

summaryPrev.addEventListener("click", () => showStep(1));

function setSubmitState(loading, message) {
    form.setAttribute("aria-busy", String(loading));
    saveButton.disabled = loading;
    draftDiscard.disabled = loading;
    saveButton.textContent = loading
        ? "저장하는 중…"
        : "설정 완료하기";
    submitStatus.textContent = message;
}

function wait(milliseconds) {
    return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

async function persistPlan(record) {
    await wait(600);

    if (forceSaveFailure) {
        throw new Error("수업용 저장 실패");
    }

    studyRecords.unshift(record);

    if (!saveStudyRecords()) {
        studyRecords.shift();
        throw new Error("브라우저 저장 실패");
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (form.getAttribute("aria-busy") === "true") return;

    const currentStep = [...flowSteps].findIndex((step) => !step.hidden);

    if (currentStep === 0) {
        titleNext.click();
        return;
    }

    if (currentStep !== 2) return;

    if (!validateTitle()) {
        showStep(0);

        window.requestAnimationFrame(() => {
            form.querySelector('[aria-invalid="true"]')?.focus();
        });

        return;
    }

    const record = {
    id: "record-" + Date.now(),
    createdAt: new Date().toISOString(),
    title: formData.title,
    duration: formData.duration,
    qna: formData.qna,
    qnaCount: formData.qnaCount,
    completed: false,
    cancelled: false
    };

    setSubmitState(true, "학습 설정을 저장하고 있습니다.");

    try {
        await persistPlan(record);

        clearDraft();

        currentFilter = "active";

        filterButtons.forEach((button) => {
            const selected = button.dataset.filter === "active";
            button.classList.toggle("is-active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });

        setSubmitState(false, "학습 설정을 저장했습니다.");

        showStudyRecords();

        showStep(3);
    } catch {
        setSubmitState(
            false,
            "저장하지 못했습니다. 입력한 내용은 그대로 두었습니다. 다시 시도해 주세요."
        );
    }
});

restartButton.addEventListener("click", () => {
    clearDraft();
    form.reset();
    syncQnaFields();

    formData.title = "";
    formData.duration = "5";
    formData.qna = false;
    formData.qnaCount = "2";

    nicknameInput.value = "";
    handleNicknameInput();
    titleCount.textContent = "0 / 60자";
    titleHelp.textContent = "학습자 이름을 2자 이상 입력해 주세요.";
    titleError.textContent = "";

    titleInput.removeAttribute("aria-invalid");
    titleField.classList.remove("is-valid", "has-error");

    durationValue.value = "5시간";

    summaryTitle.textContent = "";
    summaryDuration.textContent = "";
    summaryQna.textContent = "";

    setSubmitState(false, "");

    showStep(0);
    titleInput.focus();
});

showStudyRecords();