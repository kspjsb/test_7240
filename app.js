/**
 * K-Traveler JavaScript Controller
 * Core State Management, Tab Navigation, Travel Loops, Dress Up, and Custom Modal System
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- APPLICATION STATE ---
  const state = {
    coins: 1500,
    gems: 50,
    username: '김철수',
    userclass: '초보 방랑자',
    activeTab: 'screen-myroom',
    currentTheme: 'hanok',
    treasures: {
      pocket: { owned: false, displayed: false },
      cup: { owned: false, displayed: false }
    },
    stamps: {
      seoul_palace: false,
      seoul_tower: false,
      busan_village: false,
      busan_beach: false
    },
    avatarOutfit: {
      jeogori: 'red', // red, yellow, green
      chima: 'navy'  // navy, pink, gold
    },
    unreadNotifications: 3,
    unreadMessages: 1,
    notifications: [
      { text: "새로운 가구 '비색 청자'가 내방에 배치되었습니다.", time: "방금 전" },
      { text: "서울 경복궁 스탬프 특별 탐색이 개방되었습니다!", time: "10분 전" },
      { text: "웰컴 선물: 한국 관광 홍보 서포터즈 환영 기념 엽전 1,500닢이 지급되었습니다.", time: "1시간 전" }
    ],
    messages: [
      { sender: "서울 가이드", text: "방랑자님, 서울의 경복궁과 N서울타워에 다녀오셨나요? 지도에서 마커를 눌러 여행을 떠나보세요!" },
      { sender: "부산 가이드", text: "부산의 감천문화마을과 해운대 해수욕장은 활기가 가득한 아름다운 여행지랍니다. 꼭 들러보세요!" }
    ],
    selectedDestination: null,
    settings: {
      bgm: true,
      sfx: true
    }
  };

  // --- DESTINATION DATA ---
  const destinationData = {
    seoul_palace: {
      name: '서울 경복궁',
      cost: 200,
      stampId: 'stamp-seoul-palace',
      successMsg: '서울 경복궁에 도착하여 근정전의 단청과 아름다운 경회루 누각을 둘러보았습니다! 문화체육관광부에서 스탬프를 받았습니다.',
      emoji: '🏯'
    },
    seoul_tower: {
      name: '서울 N서울타워',
      cost: 300,
      stampId: 'stamp-seoul-tower',
      successMsg: '남산 꼭대기에 솟아 있는 N서울타워에 올라 한강과 빌딩 숲이 어우러진 서울의 장엄한 전경을 한눈에 담았습니다.',
      emoji: '🗼'
    },
    busan_village: {
      name: '부산 감천문화마을',
      cost: 400,
      stampId: 'stamp-busan-village',
      successMsg: '산자락을 따라 계단식으로 늘어선 감천문화마을의 파스텔톤 집들과 아기자기한 골목길, 어린왕자 동상을 찾아 기념 촬영을 했습니다.',
      emoji: '🏡'
    },
    busan_beach: {
      name: '부산 해운대',
      cost: 500,
      stampId: 'stamp-busan-beach',
      successMsg: '드넓게 펼쳐진 해운대 백사장과 푸른 파도를 만끽하며 시원한 바닷바람과 함께 부산의 활기찬 에너지를 경험했습니다.',
      emoji: '🏖️'
    }
  };

  // --- DOM ELEMENTS SELECTION ---
  const elCoins = document.getElementById('val-coins');
  const elGems = document.getElementById('val-gems');
  const elUsername = document.getElementById('display-username');
  const elPassUsername = document.getElementById('pass-username');
  const elPassUserclass = document.getElementById('pass-userclass');
  const elInputUsername = document.getElementById('input-username');
  const elBtnSaveUsername = document.getElementById('btn-save-username');
  
  const elBadgeNotifications = document.getElementById('badge-notifications');
  const elBadgeMessages = document.getElementById('badge-messages');
  
  const elBtnNotifications = document.getElementById('btn-notifications');
  const elBtnMessages = document.getElementById('btn-messages');
  const elBtnProfileCard = document.getElementById('btn-profile-card');
  
  const elNavItems = document.querySelectorAll('.bottom-nav .nav-item');
  const elScreens = document.querySelectorAll('.main-content .screen');
  
  const elFurnChest = document.getElementById('furn-chest');
  const elFurnCeladon = document.getElementById('furn-celadon');
  const elAvatarClickable = document.getElementById('avatar-clickable');
  const elAvatarJeogori = document.getElementById('avatar-jeogori');
  const elAvatarChima = document.getElementById('avatar-chima');
  
  const elMapMarkers = document.querySelectorAll('.map-marker');
  const elTravelPromptText = document.getElementById('travel-prompt-text');
  const elBtnStartTravel = document.getElementById('btn-start-travel');
  
  const elToggleBgm = document.getElementById('toggle-bgm');
  const elToggleSfx = document.getElementById('toggle-sfx');
  const elBtnCheatCoins = document.getElementById('btn-cheat-coins');
  const elBtnCheatGems = document.getElementById('btn-cheat-gems');
  const elBtnResetData = document.getElementById('btn-reset-data');
  
  const elModalOverlay = document.getElementById('modal-overlay');
  const elModalTitle = document.getElementById('modal-title');
  const elModalBodyScroll = document.getElementById('modal-content-body');
  const elBtnCloseModal = document.getElementById('btn-close-modal');
  const elBtnModalConfirm = document.getElementById('btn-modal-confirm');
  
  const elAudioBgm = document.getElementById('audio-bgm');

  // --- TREASURE SHOP LOGIC ---
  function openShopModal() {
    let html = `
      <div style="display:flex; flex-direction:column; gap:16px;">
        <!-- Item 1: Lucky Pouch -->
        <div style="display:flex; gap:12px; background:#F5F0E6; border:1.5px solid #C4A882; padding:10px; border-radius:12px; align-items:center;">
          <img src="traditional_pocket.jpg" style="width:70px; height:70px; object-fit:cover; border-radius:8px; border:1px solid #C4A882;" alt="귀주머니">
          <div style="flex:1; display:flex; flex-direction:column; gap:4px;">
            <h4 style="font-size:12px; font-weight:800; color:#4A3728;">화려한 귀주머니</h4>
            <p style="font-size:9px; color:#6E5643; line-height:1.4;">전통 매듭과 보석으로 장식된 수공예 복주머니입니다. 무병장수와 액운을 물리치는 효험이 있다고 전해집니다.</p>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
              <span style="font-size:10px; font-weight:700; color:#8B2500;">🪙 500</span>
              ${renderShopButton('pocket')}
            </div>
          </div>
        </div>

        <!-- Item 2: Celadon Teacup -->
        <div style="display:flex; gap:12px; background:#F5F0E6; border:1.5px solid #C4A882; padding:10px; border-radius:12px; align-items:center;">
          <img src="traditional_cup.jpg" style="width:70px; height:70px; object-fit:cover; border-radius:8px; border:1px solid #C4A882;" alt="청자 찻잔">
          <div style="flex:1; display:flex; flex-direction:column; gap:4px;">
            <h4 style="font-size:12px; font-weight:800; color:#4A3728;">비색 청자 찻잔</h4>
            <p style="font-size:9px; color:#6E5643; line-height:1.4;">고려 시대 비색 광택과 정교한 백학 상감 기법을 재현하여 흙으로 고아낸 왕실 다기 잔과 침받침 세트입니다.</p>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
              <span style="font-size:10px; font-weight:700; color:#316150;">💎 15</span>
              ${renderShopButton('cup')}
            </div>
          </div>
        </div>
      </div>
    `;

    openModal('보물 상점 🪙', html);
    bindShopActions();
  }

  function renderShopButton(itemKey) {
    const item = state.treasures[itemKey];
    if (!item.owned) {
      return `<button class="btn-primary-small shop-buy-btn" data-item="${itemKey}" style="padding:4px 10px; width:auto; font-size:9px;">구매하기</button>`;
    } else {
      const activeText = item.displayed ? '회수하기' : '배치하기';
      const activeClass = item.displayed ? 'btn-danger' : 'btn-secondary';
      const activeStyle = item.displayed ? 'background:#FFEBEE; border-color:#FFCDD2; color:#C62828;' : 'background:#EBE3D5; border-color:#8C6D53; color:#4A3728;';
      return `<button class="btn-primary-small shop-toggle-btn ${activeClass}" data-item="${itemKey}" style="padding:4px 10px; width:auto; font-size:9px; ${activeStyle}">${activeText}</button>`;
    }
  }

  const quizData = {
    pocket: {
      question: "조선 시대 새해 첫날 액운을 막고 복을 기원하며 궁중이나 양반가에서 주고받던 주머니의 명칭은 무엇일까요?",
      options: ["쌈지", "귀주머니", "전대"],
      answerIndex: 1 // 귀주머니
    },
    cup: {
      question: "고려 청자 특유의 은은하고 맑은 푸른빛을 이르는 말로, 가을 하늘과 비취새의 깃털 색에 비유되는 명칭은 무엇일까요?",
      options: ["비색", "진사색", "유청색"],
      answerIndex: 0 // 비색
    }
  };

  function startQuiz(itemKey) {
    const quiz = quizData[itemKey];
    const costType = itemKey === 'pocket' ? 'coins' : 'gems';
    const costValue = itemKey === 'pocket' ? 500 : 15;
    const costSymbol = itemKey === 'pocket' ? '🪙' : '💎';

    let html = `
      <div style="display:flex; flex-direction:column; gap:16px; padding:4px;">
        <div style="background:#FAF6EE; border:1.5px dashed #C4A882; padding:12px; border-radius:12px;">
          <span style="font-size:9px; font-weight:800; color:#8E7A6B; text-transform:uppercase; letter-spacing:0.5px;">전통 문화 퀴즈 (정답 시 획득 가능)</span>
          <p style="font-family:'Noto Serif KR', serif; font-size:12px; font-weight:700; color:#4A3728; margin-top:6px; line-height:1.6;">
            Q. ${quiz.question}
          </p>
        </div>
        
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${quiz.options.map((opt, idx) => `
            <button class="btn-secondary quiz-opt-btn" data-index="${idx}" style="text-align:left; padding:10px 14px; font-size:11px; font-weight:600; width:100%; border-radius:8px; display:block;">
              ${idx + 1}. ${opt}
            </button>
          `).join('')}
        </div>
        
        <p style="font-size:9px; color:#8E7A6B; text-align:center; margin:0;">
          ※ 정답 시 ${costSymbol} ${costValue}이 소모되며 보물을 정식 획득합니다.
        </p>
      </div>
    `;

    openModal('문화재 획득 퀴즈 📜', html);

    // Bind Option Clicks
    document.querySelectorAll('.quiz-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const selected = parseInt(btn.getAttribute('data-index'));
        if (selected === quiz.answerIndex) {
          // CORRECT
          state[costType] -= costValue;
          state.treasures[itemKey].owned = true;
          
          updateCurrencyUI();
          playSoundEffect();
          
          // Show victory modal
          openModal(
            '퀴즈 통과! 보물 획득 🎉',
            `
            <div style="text-align:center; margin:16px 0; position:relative; display:inline-block; left:50%; transform:translateX(-50%);">
              <!-- Glow aura backdrop inside modal -->
              <div style="position:absolute; top:-12px; left:-12px; right:-12px; bottom:-12px; background:radial-gradient(circle, rgba(212,175,55,0.7) 0%, rgba(212,175,55,0) 70%); border-radius:50%; z-index:-1; animation:pulse-aura 2.5s infinite ease-in-out alternate;"></div>
              <img src="${itemKey === 'pocket' ? 'traditional_pocket.jpg' : 'traditional_cup.jpg'}" style="width:100px; height:100px; object-fit:cover; border-radius:12px; border:2px solid #D4AF37; box-shadow:0 6px 15px rgba(0,0,0,0.15);" alt="획득">
            </div>
            <p style="font-family:'Noto Serif KR', serif; font-size:12px; text-align:center; line-height:1.7; color:#4A3728; margin-top:8px;">
              정답이로다! 전통 문화 지식을 명쾌하게 입증하여 보물을 획득하였네.<br><br>
              <strong>내방 보물 상점</strong>에서 <strong>배치하기</strong>를 눌러 진열해 보시게!
            </p>
            `
          );
        } else {
          // INCORRECT
          playSoundEffect();
          openModal(
            '퀴즈 실패 ❌',
            `
            <div style="text-align:center; margin-bottom:12px;">
              <span style="font-size:48px;">🤔</span>
            </div>
            <p style="font-family:'Noto Serif KR', serif; font-size:12px; text-align:center; line-height:1.7; color:#C62828;">
              오답이로다! 전통 문화 지식을 정독하고 다시 시도해 보시게.
            </p>
            `
          );
        }
      });
    });
  }

  function bindShopActions() {
    // Buy buttons -> Launch Quiz
    document.querySelectorAll('.shop-buy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemKey = btn.getAttribute('data-item');
        const costType = itemKey === 'pocket' ? 'coins' : 'gems';
        const costValue = itemKey === 'pocket' ? 500 : 15;
        
        if (state[costType] >= costValue) {
          startQuiz(itemKey);
        } else {
          alert('보유한 재화(엽전/보석)가 부족하여 퀴즈 시험에 응시할 수 없습니다!');
        }
      });
    });

    // Display toggle buttons
    document.querySelectorAll('.shop-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemKey = btn.getAttribute('data-item');
        const item = state.treasures[itemKey];
        item.displayed = !item.displayed;
        
        // Show/hide element in room
        const elItem = document.getElementById(itemKey === 'pocket' ? 'display-item-pocket' : 'display-item-cup');
        if (elItem) {
          elItem.style.display = item.displayed ? 'block' : 'none';
        }
        
        playSoundEffect();
        openShopModal();
      });
    });
  }

  function openPassportModal() {
    let stampsHtml = '';
    const stampDests = [
      { key: 'seoul_palace', name: '서울 경복궁', icon: '🏯' },
      { key: 'seoul_tower', name: '서울 N타워', icon: '🗼' },
      { key: 'busan_village', name: '부산 감천마을', icon: '🏡' },
      { key: 'busan_beach', name: '부산 해운대', icon: '🏖️' }
    ];

    stampDests.forEach(dest => {
      const unlocked = state.stamps[dest.key];
      const stampClass = unlocked ? 'stamp-item unlocked' : 'stamp-item locked';
      const statusText = unlocked ? '발급 완료' : '미발급';
      const rotateStyle = unlocked ? 'transform: rotate(-8deg); opacity: 1; border-color: #8B2500; background-color: rgba(224, 76, 56, 0.05);' : 'opacity: 0.3;';

      stampsHtml += `
        <div class="${stampClass}" style="background-color: rgba(230, 214, 193, 0.25); border: 1.5px dashed var(--color-wood-accent); border-radius: 10px; padding: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative;">
          <div class="stamp-circle" style="width: 44px; height: 44px; border-radius: 50%; border: 1.5px solid var(--color-text-muted); display: flex; flex-direction: column; align-items: center; justify-content: center; transition: all 0.3s ease; ${rotateStyle}">
            <span class="stamp-icon" style="font-size: 16px;">${dest.icon}</span>
            <span class="stamp-name" style="font-size: 8px; font-weight: 800; text-align: center; margin-top: 1px;">${dest.name}</span>
          </div>
          <span class="stamp-status" style="font-size: 8px; font-weight: 700; color: ${unlocked ? '#8B2500' : 'var(--color-text-muted)'}; margin-top: 4px;">${statusText}</span>
        </div>
      `;
    });

    // Draw a pixel-art style mini avatar representation
    let miniFace = '👸🏻';
    let miniClothes = '👘';
    if (state.avatarOutfit.jeogori === 'yellow' || state.avatarOutfit.jeogori === 'jeogori-yellow') {
      miniFace = '👧🏻';
      miniClothes = '👗';
    } else if (state.avatarOutfit.jeogori === 'green' || state.avatarOutfit.jeogori === 'jeogori-green') {
      miniFace = '👩🏻';
      miniClothes = '👚';
    }

    const html = `
      <div style="background-color: #3B5998; border: 2px solid #2B4378; border-radius: 18px; padding: 12px; box-shadow: var(--shadow-premium); text-align: left;">
        <div style="background-color: var(--color-bg-paper); border-radius: 12px; padding: 12px; display: flex; flex-direction: column; gap: 12px; border: 1px solid #D7CBB7;">
          <!-- Identity -->
          <div style="display: flex; gap: 12px; align-items: center;">
            <div style="width: 68px; height: 80px; background-color: #E2E8F0; border: 2px dashed var(--color-wood-accent); border-radius: 8px; display: flex; justify-content: center; align-items: center; overflow: hidden;">
              <div style="display: flex; flex-direction: column; align-items: center; justify-content: center;">
                <div class="mini-face" style="font-size: 22px;">${miniFace}</div>
                <div class="mini-clothes" style="font-size: 26px; margin-top: -6px;">${miniClothes}</div>
              </div>
            </div>
            <div style="flex: 1; display: flex; flex-direction: column; gap: 6px;">
              <div style="display: flex; flex-direction: column;">
                <span style="font-size: 8px; color: var(--color-text-muted); font-weight: 600; text-transform: uppercase;">성명 (Name)</span>
                <span style="font-size: 12px; font-weight: 800; color: var(--color-wood-dark);">${state.username}</span>
              </div>
              <div style="display: flex; flex-direction: column;">
                <span style="font-size: 8px; color: var(--color-text-muted); font-weight: 600; text-transform: uppercase;">신분 (Class)</span>
                <span style="font-size: 12px; font-weight: 800; color: var(--color-red-jeogori);">${state.userclass}</span>
              </div>
              <div style="display: flex; flex-direction: column;">
                <span style="font-size: 8px; color: var(--color-text-muted); font-weight: 600; text-transform: uppercase;">발급처 (Issuer)</span>
                <span style="font-size: 12px; font-weight: 800; color: var(--color-wood-dark);">대한민국 (ROK)</span>
              </div>
            </div>
          </div>

          <div style="height: 1.5px; background-image: linear-gradient(90deg, transparent, var(--color-wood-accent), transparent);"></div>

          <!-- Stamp Book -->
          <div>
            <h3 style="font-family: var(--font-traditional); font-size: 12px; color: var(--color-wood-dark); margin-bottom: 8px; border-left: 3px solid var(--color-wood-accent); padding-left: 6px;">여행 스탬프 (Stamps)</h3>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;">
              ${stampsHtml}
            </div>
          </div>
        </div>
      </div>
    `;

    openModal('탐색 여권 (Passport) ✈️', html);
  }

  // --- INITIALIZATION ---
  function init() {
    updateCurrencyUI();
    updateProfileUI();
    updateBadgesUI();
    loadBgmSfxState();
    registerEventHandlers();
  }

  // --- UI UPDATERS ---
  function updateCurrencyUI() {
    elCoins.textContent = state.coins.toLocaleString();
    elGems.textContent = state.gems.toLocaleString();
  }

  function updateProfileUI() {
    elUsername.textContent = state.username;
    if (elPassUsername) elPassUsername.textContent = state.username;
    elInputUsername.value = state.username;

    // Check stamp counts to adjust user class
    let earnedCount = 0;
    for (let key in state.stamps) {
      if (state.stamps[key]) earnedCount++;
    }

    if (earnedCount === 0) {
      state.userclass = '초보 방랑자';
    } else if (earnedCount === 1) {
      state.userclass = '수습 여행가';
    } else if (earnedCount === 2) {
      state.userclass = '숙련 탐험가';
    } else if (earnedCount === 3) {
      state.userclass = '풍류 나그네';
    } else if (earnedCount === 4) {
      state.userclass = '팔도 영웅';
    }
    if (elPassUserclass) elPassUserclass.textContent = state.userclass;
  }

  function updateBadgesUI() {
    // Notification badge
    if (state.unreadNotifications > 0) {
      elBadgeNotifications.style.display = 'flex';
      elBadgeNotifications.textContent = state.unreadNotifications;
    } else {
      elBadgeNotifications.style.display = 'none';
    }

    // Message badge
    if (state.unreadMessages > 0) {
      elBadgeMessages.style.display = 'inline-block';
      elBadgeMessages.textContent = state.unreadMessages;
    } else {
      elBadgeMessages.style.display = 'none';
    }
  }

  function loadBgmSfxState() {
    state.settings.bgm = elToggleBgm.checked;
    state.settings.sfx = elToggleSfx.checked;
  }

  // --- AUDIO SIMULATION ---
  function playSoundEffect() {
    if (!state.settings.sfx) return;
    // Attempt standard browser audio synthesis or simple tactile response
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      console.log('SFX play failed', e);
    }
  }

  function toggleBgmPlay() {
    if (state.settings.bgm) {
      elAudioBgm.play().catch(err => {
        console.log("Auto BGM blocked or audio failed", err);
      });
    } else {
      elAudioBgm.pause();
    }
  }

  // --- MODAL DIALOG CONTROLS ---
  function openModal(title, htmlContent) {
    elModalTitle.textContent = title;
    elModalBodyScroll.innerHTML = htmlContent;
    elModalOverlay.classList.add('active');
    playSoundEffect();
  }

  function closeModal() {
    elModalOverlay.classList.remove('active');
    playSoundEffect();
  }

  // --- SCREEN SWITCHING LOGIC ---
  function switchScreen(targetScreenId) {
    state.activeTab = targetScreenId;

    // Toggle active screens
    elScreens.forEach(screen => {
      if (screen.id === targetScreenId) {
        screen.classList.add('active');
      } else {
        screen.classList.remove('active');
      }
    });

    // Toggle active tab navigation item visual highlight
    elNavItems.forEach(item => {
      if (item.getAttribute('data-target') === targetScreenId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    playSoundEffect();
  }

  // --- EVENTS & HANDLERS ---
  function registerEventHandlers() {
    // 1. Tab switches
    elNavItems.forEach(item => {
      item.addEventListener('click', () => {
        const target = item.getAttribute('data-target');
        switchScreen(target);
      });
    });

    // 2. Profile Card Shortcut click -> Open Passport Modal
    elBtnProfileCard.addEventListener('click', () => {
      openPassportModal();
    });

    // Theme Toggle Button Click Handler
    const elBtnToggleTheme = document.getElementById('btn-toggle-theme');
    const elRoomCanvas = document.getElementById('room-canvas');
    
    elBtnToggleTheme.addEventListener('click', () => {
      if (state.currentTheme === 'hanok') {
        state.currentTheme = 'ssamzigil';
        elRoomCanvas.classList.add('theme-ssamzigil');
        elBtnToggleTheme.innerHTML = '<i class="fa-solid fa-palette"></i> 한옥 테마';
        
        openModal(
          '테마 변경 완료 🎨',
          `
          <div style="text-align:center; margin-bottom:12px;">
            <span style="font-size:48px;">🎨</span>
          </div>
          <p style="font-family: 'Noto Serif KR', serif; font-size:12px; line-height:1.7; text-align:center;">
            내방 테마가 <strong>활기찬 쌈지길</strong>로 변경되었습니다!<br>
            아름다운 서울 인사동의 문화 거리를 거닐어 보세요.
          </p>
          `
        );
      } else {
        state.currentTheme = 'hanok';
        elRoomCanvas.classList.remove('theme-ssamzigil');
        elBtnToggleTheme.innerHTML = '<i class="fa-solid fa-palette"></i> 테마 변경';
      }
      playSoundEffect();
    });

    // 3. Header Buttons (Notifications / Messages)
    elBtnNotifications.addEventListener('click', () => {
      state.unreadNotifications = 0;
      updateBadgesUI();
      
      let html = '<div style="display:flex; flex-direction:column; gap:10px;">';
      state.notifications.forEach(notif => {
        html += `
          <div style="background:#F3ECE1; border:1px solid #D3C5B2; padding:8px; border-radius:8px;">
            <p style="font-size:11px; font-weight:600; color:#4A3728;">${notif.text}</p>
            <span style="font-size:8px; color:gray; display:block; text-align:right;">${notif.time}</span>
          </div>
        `;
      });
      html += '</div>';

      openModal('알림 보관함', html);
    });

    elBtnMessages.addEventListener('click', () => {
      state.unreadMessages = 0;
      updateBadgesUI();

      let html = '<div class="messages-list-wrapper">';
      state.messages.forEach(msg => {
        html += `
          <div class="message-item">
            <span class="msg-sender"><i class="fa-solid fa-feather-pointed"></i> ${msg.sender}</span>
            <p class="msg-body">${msg.text}</p>
          </div>
        `;
      });
      html += '</div>';

      openModal('방랑 서신', html);
    });

    // 4. Modal actions
    elBtnCloseModal.addEventListener('click', closeModal);
    elBtnModalConfirm.addEventListener('click', closeModal);
    elModalOverlay.addEventListener('click', (e) => {
      if (e.target === elModalOverlay) closeModal();
    });

    // 5. Furniture interactions
    elFurnChest.addEventListener('click', () => {
      openModal(
        '주칠 나전가구 (붉은 자개 서랍장)',
        `
        <div style="text-align:center; margin-bottom:12px;">
          <span style="font-size:48px;">🗄️</span>
        </div>
        <p style="font-family: 'Noto Serif KR', serif; font-size:12px; line-height:1.7;">
          <strong>주칠 나전가구</strong>는 조선 시대 왕실이나 높은 지위의 상류층 방안에 귀중한 서책과 서류, 귀중품들을 소장하던 붉은빛의 자개장입니다.
          <br><br>
          이 가구는 소나무에 천연 옻칠을 여러 번 입혀 부식을 막은 후, 영롱한 빛을 반사하는 자연 조개껍질(나전) 조각들을 하나하나 모자이크하여 완성하였습니다. 
          상서로운 문양인 십장생이나 나비, 연꽃을 수놓아 소유자의 장수와 복을 소망하는 백성들의 간곡한 마음이 깃들어 있습니다.
        </p>
        `
      );
    });

    elFurnCeladon.addEventListener('click', () => {
      openModal(
        '비색 청자 (상감청자 운학문 매병)',
        `
        <div style="text-align:center; margin-bottom:12px;">
          <span style="font-size:48px;">🏺</span>
        </div>
        <p style="font-family: 'Noto Serif KR', serif; font-size:12px; line-height:1.7;">
          <strong>비색 청자</strong>는 고려인들의 뛰어난 예술성과 자기 제작 노하우가 집약된 한국 미술의 최고 걸작 중 하나입니다.
          <br><br>
          비색(翡色)이란 청명한 가을 하늘과 푸른 비취새의 깃털 빛깔을 빼닮았다 하여 붙여진 오묘한 비취록색을 지칭합니다. 
          특히 도자기 겉 표면을 음각으로 깎아낸 홈에 백토와 자토를 메워 가마에 굽는 '상감(象嵌) 공법'을 접목하여, 학들이 상서로운 구름 사이를 유유히 날아오르는 화려한 하늘 풍경을 도자기 몸통 전체에 화폭처럼 재현해냈습니다.
        </p>
        `
      );
    });

    // 6. Interactive Dress up click cycling
    const outfits = [
      { jeogori: 'jeogori-red', chima: 'chima-navy', label: '붉은 저고리와 청색 치마 (궁중 당의)' },
      { jeogori: 'jeogori-yellow', chima: 'chima-pink', label: '노란 저고리와 분홍 치마 (화사한 새색시)' },
      { jeogori: 'jeogori-green', chima: 'chima-gold', label: '초록 당의와 황금 치마 (풍류 양반가)' }
    ];
    let outfitIndex = 0;

    elAvatarClickable.addEventListener('click', () => {
      outfitIndex = (outfitIndex + 1) % outfits.length;
      const current = outfits[outfitIndex];

      // Remove existing color classes
      elAvatarJeogori.className = 'jeogori-jacket ' + current.jeogori;
      elAvatarChima.className = 'chima-skirt ' + current.chima;

      // Update Mini Passport Preview Emojis if elements exist
      const miniFace = document.querySelector('.mini-face');
      const miniClothes = document.querySelector('.mini-clothes');
      
      if (miniFace && miniClothes) {
        if (outfitIndex === 0) {
          miniFace.textContent = '👸🏻';
          miniClothes.textContent = '👘';
        } else if (outfitIndex === 1) {
          miniFace.textContent = '👧🏻';
          miniClothes.textContent = '👗';
        } else {
          miniFace.textContent = '👩🏻';
          miniClothes.textContent = '👚';
        }
      }

      // Play SFX
      playSoundEffect();

      // Show temporary float text bubble on dress update
      const bubble = elAvatarClickable.querySelector('.avatar-interaction-bubble span');
      bubble.textContent = current.label;
      
      const bubbleContainer = elAvatarClickable.querySelector('.avatar-interaction-bubble');
      bubbleContainer.style.opacity = '1';
      bubbleContainer.style.transform = 'translate(-50%, -10px) scale(1)';
      
      setTimeout(() => {
        bubbleContainer.style.opacity = '0';
        bubbleContainer.style.transform = 'translate(-50%, 0) scale(0.9)';
      }, 1500);
    });

    // 7. Interactive Map Destinations Marker clicks
    elMapMarkers.forEach(marker => {
      marker.addEventListener('click', () => {
        const destKey = marker.getAttribute('data-dest');
        const dest = destinationData[destKey];
        state.selectedDestination = destKey;

        // Visual selection update
        elMapMarkers.forEach(m => m.classList.remove('selected'));
        marker.classList.add('selected');

        // Update travel CTA area text
        if (state.stamps[destKey]) {
          elTravelPromptText.innerHTML = `<strong>${dest.name}</strong> 은(는) 이미 다녀온 여행지입니다. 여권에 스탬프가 찍혀 있습니다.`;
          elBtnStartTravel.textContent = '다시 여행 가기 (무료)';
          elBtnStartTravel.classList.remove('disabled');
        } else {
          elTravelPromptText.innerHTML = `<strong>${dest.name}</strong> 로 여행을 떠나시겠습니까?<br>소모 엽전: 🪙 ${dest.cost} (보유: ${state.coins})`;
          elBtnStartTravel.textContent = `여행 떠나기 (🪙 ${dest.cost})`;
          
          if (state.coins >= dest.cost) {
            elBtnStartTravel.classList.remove('disabled');
          } else {
            elBtnStartTravel.classList.add('disabled');
            elTravelPromptText.innerHTML += '<br><span style="color:#C62828; font-weight:700;">※ 엽전이 부족합니다. 설정을 눌러 지원금을 받으세요!</span>';
          }
        }

        playSoundEffect();
      });
    });

    // 8. Start Travel click execution
    elBtnStartTravel.addEventListener('click', () => {
      if (elBtnStartTravel.classList.contains('disabled') || !state.selectedDestination) return;

      const destKey = state.selectedDestination;
      const dest = destinationData[destKey];

      // If already visited, traveling is free, otherwise deduct coin cost
      if (!state.stamps[destKey]) {
        if (state.coins < dest.cost) return; // double check
        state.coins -= dest.cost;
        state.stamps[destKey] = true;
      }

      // Disable button during mock travel animations
      elBtnStartTravel.classList.add('disabled');
      elBtnStartTravel.textContent = '마차 타고 여행 가는 중... 🐎';
      
      playSoundEffect();

      // Show travel loading animation screen overlay or simulation timer
      setTimeout(() => {
        // Unlock stamp UI item in Passport
        const elStamp = document.getElementById(dest.stampId);
        if (elStamp) {
          elStamp.classList.remove('locked');
          elStamp.classList.add('unlocked');
          
          const elStatus = elStamp.querySelector('.stamp-status');
          if (elStatus) elStatus.textContent = '발급 완료';
        }

        updateCurrencyUI();
        updateProfileUI();

        // Update travel map view prompt
        elTravelPromptText.innerHTML = `<strong>${dest.name}</strong> 은(는) 이미 다녀온 여행지입니다. 여권에 스탬프가 찍혀 있습니다.`;
        elBtnStartTravel.textContent = '다시 여행 가기 (무료)';
        elBtnStartTravel.classList.remove('disabled');

        // Open custom congratulations modal
        openModal(
          `여행 기록 완료 (${dest.emoji})`,
          `
          <div style="text-align:center; margin-bottom:12px;">
            <span style="font-size:54px;">✨${dest.emoji}✨</span>
          </div>
          <p style="font-family: 'Noto Serif KR', serif; font-size:12px; line-height:1.7;">
            <strong>${dest.name}</strong> 에 무사히 당도하였습니다!
            <br><br>
            ${dest.successMsg}
            <br><br>
            조선 조정에서 여행을 공식적으로 인증하여 <strong>탐색 여권</strong>에 이쁜 스탬프가 발행되었습니다!
          </p>
          `
        );

        playSoundEffect();
      }, 1500);
    });

    // 9. Profile Editor / Save button
    elBtnSaveUsername.addEventListener('click', () => {
      const name = elInputUsername.value.trim();
      if (name.length > 0) {
        state.username = name;
        updateProfileUI();
        playSoundEffect();
        
        openModal('설정 변경', `<p style="text-align:center;">성명이 <strong>${name}</strong>(으)로 변경 완료되었습니다.</p>`);
      }
    });

    // 10. Sound config toggles
    elToggleBgm.addEventListener('change', () => {
      state.settings.bgm = elToggleBgm.checked;
      toggleBgmPlay();
      playSoundEffect();
    });

    elToggleSfx.addEventListener('change', () => {
      state.settings.sfx = elToggleSfx.checked;
      playSoundEffect();
    });

    // 11. Cheat keys
    elBtnCheatCoins.addEventListener('click', () => {
      state.coins += 500;
      updateCurrencyUI();
      playSoundEffect();
    });

    elBtnCheatGems.addEventListener('click', () => {
      state.gems += 10;
      updateCurrencyUI();
      playSoundEffect();
    });

    // 12. Full reset
    elBtnResetData.addEventListener('click', () => {
      if (confirm('모든 유적지 여행 기록과 보유한 재화 및 설정이 초기화됩니다. 계속하시겠습니까?')) {
        state.coins = 1500;
        state.gems = 50;
        state.username = '김철수';
        state.userclass = '초보 방랑자';
        state.selectedDestination = null;
        
        for (let key in state.stamps) {
          state.stamps[key] = false;
          const elStamp = document.getElementById(destinationData[key].stampId);
          if (elStamp) {
            elStamp.className = 'stamp-item locked';
            const elStatus = elStamp.querySelector('.stamp-status');
            if (elStatus) elStatus.textContent = '미발급';
          }
        }

        // Reset pins highlight
        elMapMarkers.forEach(m => m.classList.remove('selected'));
        elTravelPromptText.textContent = '여행할 유적지를 지도의 마커에서 선택해주세요.';
        elBtnStartTravel.textContent = '여행 떠나기 (선택 안 함)';
        elBtnStartTravel.classList.add('disabled');

        // Reset Theme
        state.currentTheme = 'hanok';
        const elRoomCanvas = document.getElementById('room-canvas');
        const elBtnToggleTheme = document.getElementById('btn-toggle-theme');
        if (elRoomCanvas) elRoomCanvas.classList.remove('theme-ssamzigil');
        if (elBtnToggleTheme) elBtnToggleTheme.innerHTML = '<i class="fa-solid fa-palette"></i> 테마 변경';

        // Reset Outfit
        elAvatarJeogori.className = 'jeogori-jacket jeogori-red';
        elAvatarChima.className = 'chima-skirt chima-navy';

        // Reset Mini preview if elements exist
        const miniFaceReset = document.querySelector('.mini-face');
        const miniClothesReset = document.querySelector('.mini-clothes');
        if (miniFaceReset) miniFaceReset.textContent = '👸🏻';
        if (miniClothesReset) miniClothesReset.textContent = '👘';

        updateCurrencyUI();
        updateProfileUI();
        
        state.unreadNotifications = 3;
        state.unreadMessages = 1;
        updateBadgesUI();

        playSoundEffect();
        openModal('초기화 완료', '<p style="text-align:center;">모든 모험 데이터가 정갈하게 세척 및 복구되었습니다.</p>');
      }
    });
  }

  // Run initial build on load
  init();
});
