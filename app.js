const chatContainer = document.getElementById('chatContainer');
const questionForm = document.getElementById('questionForm');
const questionInput = document.getElementById('questionInput');
const sendBtn = document.getElementById('sendBtn');

// 자동 높이 조절
questionInput.addEventListener('input', () => {
    questionInput.style.height = 'auto';
    questionInput.style.height = Math.min(questionInput.scrollHeight, 120) + 'px';
});

// Enter로 전송 (Shift+Enter는 줄바꿈)
questionInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        questionForm.dispatchEvent(new Event('submit'));
    }
});

// 폼 제출
questionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = questionInput.value.trim();
    if (!text) return;

    // 환영 메시지 제거
    const welcome = chatContainer.querySelector('.welcome-message');
    if (welcome) welcome.remove();

    // 사용자 메시지 추가
    addMessage('user', text);

    // 입력 초기화
    questionInput.value = '';
    questionInput.style.height = 'auto';

    // AI 응답
    showTyping();
    setTimeout(() => {
        removeTyping();
        const reply = findAnswer(text);
        addMessage('ai', reply);
        addResetButton();
    }, 500 + Math.random() * 500);
});

function addMessage(role, text) {
    const div = document.createElement('div');
    div.className = `message ${role}`;

    const avatar = role === 'user' ? '👤' : '🤖';
    const label = role === 'user' ? '나' : 'AI';

    div.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            <div class="message-label">${label}</div>
            <div class="message-bubble">${escapeHtml(text)}</div>
        </div>
    `;

    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function showTyping() {
    sendBtn.disabled = true;
    const div = document.createElement('div');
    div.className = 'message ai typing';
    div.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="message-label">AI</div>
            <div class="message-bubble">
                <div class="typing-indicator">
                    <span></span><span></span><span></span>
                </div>
            </div>
        </div>
    `;
    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function removeTyping() {
    sendBtn.disabled = false;
    const typing = chatContainer.querySelector('.typing');
    if (typing) typing.remove();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 처음으로 돌아가기 버튼
function addResetButton() {
    const div = document.createElement('div');
    div.className = 'reset-area';
    div.innerHTML = '<button class="reset-btn" onclick="goHome()">처음으로 돌아가기</button>';
    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function goHome() {
    chatContainer.innerHTML = `
        <div class="welcome-message">
            <div class="welcome-icon">💬</div>
            <h2>안녕하세요!</h2>
            <p>궁금한 것을 질문해 주세요.<br>AI가 답변해 드립니다.</p>
            <div class="category-chips">
                <button class="chip" onclick="askSample('진료 예약은 어떻게 하나요?')">예약 문의</button>
                <button class="chip" onclick="askSample('안면거상이 뭔가요?')">안면거상</button>
                <button class="chip" onclick="askSample('이마거상이 뭔가요?')">이마거상</button>
                <button class="chip" onclick="askSample('눈밑하거상이 뭔가요?')">눈밑하거상</button>
                <button class="chip" onclick="askSample('필러는 어떤 브랜드 쓰시나요?')">필러와 보톡스</button>
                <button class="chip" onclick="askSample('리쥬란힐러 효과는 어때요?')">리쥬란힐러</button>
                <button class="chip" onclick="askSample('상담비는 따로 받나요?')">비용 문의</button>
                <button class="chip" onclick="askSample('수술 후 붓기는 얼마나 가나요?')">회복 관리</button>
                <button class="chip" onclick="askSample('병원은 어디에 있어요?')">병원 안내</button>
                <button class="chip" onclick="askSample('필러 시술 직후 주의할 점이 있나요?')">필러 주의사항</button>
                <button class="chip" onclick="askSample('수술 후 언제 병원에 와야 하나요?')">치료일정</button>
            </div>
        </div>
    `;
}

// 카테고리 칩 클릭 시 샘플 질문 전송
function askSample(text) {
    questionInput.value = text;
    questionForm.dispatchEvent(new Event('submit'));
}

// 키워드 기반 Q&A 매칭
function findAnswer(userInput) {
    const input = userInput.toLowerCase().replace(/[?\s]+/g, ' ').trim();

    // 각 Q&A에 대해 유사도 점수 계산
    let bestMatch = null;
    let bestScore = 0;

    for (const item of QA_DATA) {
        const question = item.q.toLowerCase().replace(/[?\s]+/g, ' ').trim();
        const score = calculateScore(input, question);

        if (score > bestScore) {
            bestScore = score;
            bestMatch = item;
        }
    }

    // 점수가 일정 이상이면 매칭된 답변 반환
    if (bestMatch && bestScore >= 0.3) {
        return bestMatch.a;
    }

    // 카테고리 키워드로 관련 질문 추천
    const suggestions = findRelatedQuestions(input);
    if (suggestions.length > 0) {
        let reply = '정확한 답변을 찾지 못했어요. 혹시 이런 질문이신가요?\n\n';
        suggestions.forEach((s, i) => {
            reply += `${i + 1}. ${s.q}\n`;
        });
        reply += '\n위 질문 중 하나를 그대로 입력해 보세요!';
        return reply;
    }

    return '죄송합니다. 해당 질문에 대한 답변을 찾지 못했습니다.\n\n예약, 시술, 비용, 회복, 병원 이용 등에 대해 질문해 주세요!\n\n예시: "예약은 어떻게 하나요?", "필러 유지기간", "수술 후 회복기간"';
}

function calculateScore(input, question) {
    // 완전 일치
    if (input === question) return 1.0;

    // 입력이 질문에 포함되거나 질문이 입력에 포함
    if (question.includes(input) || input.includes(question)) return 0.8;

    // 키워드 매칭
    const inputWords = extractKeywords(input);
    const questionWords = extractKeywords(question);

    if (inputWords.length === 0 || questionWords.length === 0) return 0;

    let matchCount = 0;
    for (const word of inputWords) {
        for (const qWord of questionWords) {
            if (qWord.includes(word) || word.includes(qWord)) {
                matchCount++;
                break;
            }
        }
    }

    return matchCount / Math.max(inputWords.length, 1);
}

function extractKeywords(text) {
    // 불용어 제거
    const stopWords = ['은', '는', '이', '가', '을', '를', '의', '에', '도', '로', '와', '과', '해', '한', '할', '하', '된', '되', '좀', '것', '거', '수', '게', '요', '나', '다', '어떻게', '어떤', '뭐', '뭔', '얼마나', '얼마', '몇', '인가', '인가요', '가요', '나요', '해요', '돼요', '되나요', '하나요', '있나요', '있어요', '할까요', '인데', '데', '는데', '그', '저', '이런', '그런', '좀', '많이', '정말', '진짜', '너무', '아주', '매우'];

    return text
        .replace(/[^가-힣a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter(w => w.length >= 2 || (w.length === 1 && !stopWords.includes(w)))
        .filter(w => !stopWords.includes(w));
}

function findRelatedQuestions(input) {
    const keywords = extractKeywords(input);
    if (keywords.length === 0) return [];

    const scored = QA_DATA.map(item => {
        const qKeywords = extractKeywords(item.q.toLowerCase());
        let matches = 0;
        for (const kw of keywords) {
            for (const qkw of qKeywords) {
                if (qkw.includes(kw) || kw.includes(qkw)) {
                    matches++;
                    break;
                }
            }
        }
        return { ...item, score: matches };
    });

    return scored
        .filter(s => s.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
}
