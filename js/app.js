const AppState = {
  cars: [],
  difficulties: [],
  obstacles: [],
  seedLeaderboard: [],
  profile: null,
  selectedCarId: 'subaru-wrx',
  selectedDifficultyId: 'medium',
  game: null
};

const DIFFICULTY_LABELS = {
  easy: 'მარტივი',
  medium: 'საშუალო',
  hard: 'რთული'
};

function notify(type, message) {
  if (typeof toastr !== 'undefined') {
    toastr.options = {
      positionClass: 'toast-bottom-right',
      timeOut: 2600,
      progressBar: true
    };
    toastr[type](message);
  }
}

function showGlobalError(message) {
  $('#global-alert').text(message).slideDown(220);
}


function switchSection(sectionId) {
  if (AppState.game && AppState.game.isRunning && sectionId !== 'section-race') {
    AppState.game.stop();
    $('#race-start-overlay').fadeIn(180);
    $('#race-pause-overlay, #race-gameover-overlay').hide();
  }

  $('.nav-btn').removeClass('active');
  $(`.nav-btn[data-section="${sectionId}"]`).addClass('active');

  const $current = $('.app-section:visible');
  const $target = $(`#${sectionId}`);

  if ($current.attr('id') === sectionId) return;

  $current.fadeOut(140, () => {
    $target.fadeIn(180);
    if (sectionId === 'section-race') {
      syncRaceSetup();
    }
    if (sectionId === 'section-leaderboard') {
      renderLeaderboard();
    }
  });
}


function updateDriverPreview(profileData) {
  const name = profileData.playerName || 'არ არის დარეგისტრირებული';
  const num = profileData.carNumber ? `#${String(profileData.carNumber).padStart(2, '0')}` : '#00';

  $('#preview-name').text(name);
  $('#preview-number').text(num);
  $('#preview-team').text(profileData.playerTeam || 'Tbilisi Midnight');
  $('#preview-email').text(profileData.playerEmail || '—');
  $('#preview-age').text(profileData.playerAge ? `${profileData.playerAge} წელი` : '—');
}

function applySavedProfileToUI(profile) {
  if (!profile) return;

  $('#playerName').val(profile.playerName);
  $('#carNumber').val(profile.carNumber);
  $('#playerEmail').val(profile.playerEmail);
  $('#playerAge').val(profile.playerAge);
  $('#playerTeam').val(profile.playerTeam);
  $('#agreeRules').prop('checked', true);

  updateDriverPreview(profile);

  $('#header-pilot-name').text(profile.playerName);
  $('#header-pilot-num').text(`#${String(profile.carNumber).padStart(2, '0')}`);
  $('#header-pilot-status').addClass('registered');
  $('#profile-saved-badge').text('სტატუსი: დარეგისტრირებული').addClass('active');
}


function initRegistrationForm() {
  const handleValidSubmit = () => {
    try {
      const profile = {
        playerName: $('#playerName').val().trim(),
        carNumber: Number($('#carNumber').val()),
        playerEmail: $('#playerEmail').val().trim(),
        playerAge: Number($('#playerAge').val()),
        playerTeam: $('#playerTeam').val()
      };

      AppState.profile = profile;
      savePlayerProfile(profile);
      applySavedProfileToUI(profile);
      notify('success', `პილოტი ${profile.playerName} წარმატებით შეინახა`);
    } catch (err) {
      showGlobalError('პროფილის შენახვისას დაფიქსირდა შეცდომა.');
    }
  };

  if ($.fn.validate) {
    $.validator.addMethod('validNickname', (value) => {
      return /^[a-zA-Z0-9_Ⴀ-ჿ\s-]{3,24}$/.test(value.trim());
    }, 'სახელი უნდა შეიცავდეს 3-დან 24-მდე სიმბოლოს');

    $('#registration-form').validate({
      rules: {
        playerName: {
          required: true,
          validNickname: true
        },
        carNumber: {
          required: true,
          digits: true,
          min: 1,
          max: 99
        },
        playerEmail: {
          required: true,
          email: true
        },
        playerAge: {
          required: true,
          digits: true,
          min: 12,
          max: 99
        },
        agreeRules: {
          required: true
        }
      },
      messages: {
        playerName: {
          required: 'შეიყვანეთ პილოტის სახელი'
        },
        carNumber: {
          required: 'მიუთითეთ საბორტო ნომერი',
          min: 'ნომერი უნდა იყოს 1-დან 99-მდე',
          max: 'ნომერი უნდა იყოს 1-დან 99-მდე'
        },
        playerEmail: {
          required: 'შეიყვანეთ ელ-ფოსტა',
          email: 'ელ-ფოსტის ფორმატი არასწორია'
        },
        playerAge: {
          required: 'მიუთითეთ ასაკი',
          min: 'მინიმალური ასაკია 12 წელი',
          max: 'შეიყვანეთ რეალური ასაკი'
        },
        agreeRules: {
          required: 'გასაგრძელებლად დაეთანხმეთ ტრასის წესებს'
        }
      },
      errorPlacement: (error, element) => {
        const targetId = `#err-${element.attr('name')}`;
        $(targetId).empty().append(error);
      },
      submitHandler: (form, event) => {
        event.preventDefault();
        handleValidSubmit();
      }
    });
  } else {
  
    $('#registration-form').on('submit', (e) => {
      e.preventDefault();
      $('.field-error').text('');

      const name = $('#playerName').val().trim();
      const email = $('#playerEmail').val().trim();
      const age = Number($('#playerAge').val());
      const num = Number($('#carNumber').val());
      const agreed = $('#agreeRules').is(':checked');

      let valid = true;
      if (name.length < 3) {
        $('#err-playerName').text('სახელი უნდა შეიცავდეს მინიმუმ 3 სიმბოლოს');
        valid = false;
      }
      if (!email.includes('@') || !email.includes('.')) {
        $('#err-playerEmail').text('ელ-ფოსტის ფორმატი არასწორია');
        valid = false;
      }
      if (!age || age < 12 || age > 99) {
        $('#err-playerAge').text('ასაკი უნდა იყოს 12-დან 99-მდე');
        valid = false;
      }
      if (!num || num < 1 || num > 99) {
        $('#err-carNumber').text('საბორტო ნომერი უნდა იყოს 1-დან 99-მდე');
        valid = false;
      }
      if (!agreed) {
        $('#err-agreeRules').text('დაეთანხმეთ ტრასის წესებს');
        valid = false;
      }

      if (valid) handleValidSubmit();
    });
  }


  $('#registration-form input, #registration-form select').on('input change', () => {
    updateDriverPreview({
      playerName: $('#playerName').val().trim(),
      carNumber: $('#carNumber').val(),
      playerTeam: $('#playerTeam').val(),
      playerEmail: $('#playerEmail').val().trim(),
      playerAge: $('#playerAge').val()
    });
  });
}


function renderGarage() {
  const classFilter = $('#filter-class').val();
  const driveFilter = $('#filter-drive').val();
  const searchQuery = $('#filter-search').val().trim().toLowerCase();

  const filteredCars = AppState.cars.filter((car) => {
    const matchClass = classFilter === 'all' || car.class === classFilter;
    const matchDrive = driveFilter === 'all' || car.drive === driveFilter;
    const matchSearch = car.name.toLowerCase().includes(searchQuery);
    return matchClass && matchDrive && matchSearch;
  });


  const totals = filteredCars.reduce(
    (acc, car) => {
      acc.speed += car.topSpeed;
      acc.handling += car.handling;
      return acc;
    },
    { speed: 0, handling: 0 }
  );

  const count = filteredCars.length;
  $('#garage-stat-count').text(count);
  $('#garage-stat-speed').text(count ? `${Math.round(totals.speed / count)} კმ/სთ` : '0 კმ/სთ');
  $('#garage-stat-handling').text(count ? `${Math.round(totals.handling / count)} / 100` : '0 / 100');

  if (!count) {
    $('#cars-grid').html('<div class="card empty-state" style="grid-column: 1 / -1;">ფილტრის მიხედვით ავტომობილი ვერ მოიძებნა.</div>');
    return;
  }


  const cardsHtml = filteredCars
    .map((car) => {
      const { id, name, year, class: carClass, drive, topSpeed, handling, color } = car;
      const selectedClass = id === AppState.selectedCarId ? 'selected' : '';
      return `
        <article class="car-card ${selectedClass}" data-car-id="${id}">
          <div class="car-card-top">
            <span class="car-swatch" style="background-color: ${color};"></span>
            <div class="car-badges">
              <span class="mini-badge">${carClass}</span>
              <span class="mini-badge">${drive}</span>
            </div>
          </div>
          <h3>${name}</h3>
          <span class="car-card-year">${year} წელი</span>
          <div class="car-card-metrics">
            <span>სიჩქარე: <strong>${topSpeed}</strong></span>
            <span>მართვა: <strong>${handling}</strong></span>
          </div>
        </article>
      `;
    })
    .join('');

  $('#cars-grid').html(cardsHtml);
}


function renderSelectedCarDetails() {
  const car = AppState.cars.find((item) => item.id === AppState.selectedCarId) || AppState.cars[0];
  if (!car) return;

  AppState.selectedCarId = car.id;

  $('#spec-color').css('background-color', car.color);
  $('#spec-name').text(car.name);
  $('#spec-meta').text(`${car.class} | ${car.drive} | ${car.year}`);
  $('#spec-desc').text(car.description);

  $('#val-speed').text(`${car.topSpeed} კმ/სთ`);
  $('#val-handling').text(`${car.handling} / 100`);
  $('#val-accel').text(`${car.acceleration} / 100`);

  const speedPct = Math.min(100, Math.round((car.topSpeed / 340) * 100));

  $('#bar-speed').stop(true).animate({ width: `${speedPct}%` }, 320);
  $('#bar-handling').stop(true).animate({ width: `${car.handling}%` }, 320);
  $('#bar-accel').stop(true).animate({ width: `${car.acceleration}%` }, 320);
}

function renderDifficulties() {
  const html = AppState.difficulties
    .map((diff) => {
      const isActive = diff.id === AppState.selectedDifficultyId ? 'active' : '';
      return `
        <div class="diff-option ${isActive}" data-diff-id="${diff.id}">
          <div class="diff-head">
            <strong>${diff.label}</strong>
            <span class="diff-mult">x${diff.scoreMultiplier}</span>
          </div>
          <p class="diff-desc">${diff.description}</p>
        </div>
      `;
    })
    .join('');

  $('#difficulty-list').html(html);
}

function renderObstacleLegend() {
  const html = AppState.obstacles
    .map((obs) => {
      const bonusClass = obs.isBonus ? 'bonus' : '';
      const ptsLabel = obs.isBonus ? `+${obs.points} / ნიტრო` : `+${obs.points} აცილება`;
      return `
        <div class="legend-item">
          <div class="legend-left">
            <span class="legend-dot" style="background-color: ${obs.color};"></span>
            <span>${obs.label}</span>
          </div>
          <span class="legend-pts ${bonusClass}">${ptsLabel}</span>
        </div>
      `;
    })
    .join('');

  $('#obstacle-legend').html(html);
}

function syncRaceSetup() {
  const car = AppState.cars.find((c) => c.id === AppState.selectedCarId) || AppState.cars[0];
  const diff = AppState.difficulties.find((d) => d.id === AppState.selectedDifficultyId) || AppState.difficulties[1];

  $('#hud-car-name').text(car.name);
  $('#hud-diff-label').text(diff.label);
  $('#overlay-setup-text').text(`ავტომობილი: ${car.name} | სირთულე: ${diff.label}`);

  if (AppState.game) {
    AppState.game.configure(car, diff);
  }
}

function updateHudDisplay(hud) {
  $('#hud-score').text(hud.score);
  $('#hud-time').text(formatTime(hud.elapsedTime));
  $('#hud-speed').text(`${hud.speedKmh} კმ/სთ`);
  $('#hud-dodged').text(hud.dodged);
  $('#hud-nitro-fill').css('width', `${Math.round(hud.nitro)}%`);

  let livesHtml = '';
  for (let i = 0; i < hud.maxLives; i += 1) {
    const lost = i >= hud.lives ? 'lost' : '';
    livesHtml += `<span class="life-pip ${lost}"></span>`;
  }
  $('#hud-lives').html(livesHtml);
}

function handleGameOver(result) {
  const playerName = AppState.profile ? AppState.profile.playerName : 'სტუმარი';
  const previousBest = getCombinedLeaderboard()
    .filter((item) => item.playerName === playerName)
    .reduce((max, item) => Math.max(max, item.score), 0);

  const today = new Date().toISOString().split('T')[0];
  const record = {
    id: `run-${Date.now()}`,
    playerName,
    carName: result.carName,
    difficulty: result.difficulty,
    score: result.score,
    duration: result.duration,
    dodged: result.dodged,
    date: today,
    isUserRun: true
  };

  saveRaceResult(record);

  $('#res-score').text(result.score);
  $('#res-time').text(formatTime(result.duration));
  $('#res-dodged').text(result.dodged);

  if (result.score > previousBest && result.score > 0) {
    $('#gameover-record-msg').show();
    notify('success', `ახალი პირადი რეკორდი: ${result.score} ქულა`);
  } else {
    $('#gameover-record-msg').hide();
    notify('info', `რბოლა დასრულდა — ${result.score} ქულა`);
  }

  $('#race-pause-overlay').hide();
  $('#race-gameover-overlay').fadeIn(220);
}

function getCombinedLeaderboard() {
  const saved = getUserScores();
  return [...AppState.seedLeaderboard, ...saved];
}


function renderLeaderboard() {
  const allScores = getCombinedLeaderboard();
  const diffFilter = $('#lb-filter-difficulty').val();
  const query = $('#lb-filter-search').val().trim().toLowerCase();
  const sortKey = $('#lb-sort').val();

  const filtered = allScores
    .filter((row) => {
      const matchDiff = diffFilter === 'all' || row.difficulty === diffFilter;
      const matchQuery =
        row.playerName.toLowerCase().includes(query) ||
        row.carName.toLowerCase().includes(query);
      return matchDiff && matchQuery;
    })
    .sort((a, b) => b[sortKey] - a[sortKey]);


  const stats = filtered.reduce(
    (acc, item) => {
      acc.totalScore += item.score;
      if (item.score > acc.bestScore) acc.bestScore = item.score;
      if (item.duration > acc.bestTime) acc.bestTime = item.duration;
      return acc;
    },
    { totalScore: 0, bestScore: 0, bestTime: 0 }
  );

  $('#lb-stat-total').text(filtered.length);
  $('#lb-stat-best').text(stats.bestScore);
  $('#lb-stat-avg').text(filtered.length ? Math.round(stats.totalScore / filtered.length) : 0);
  $('#lb-stat-time').text(formatTime(stats.bestTime));

  if (!filtered.length) {
    $('#leaderboard-body').empty();
    $('#leaderboard-empty').show();
    return;
  }

  $('#leaderboard-empty').hide();
  const currentPilot = AppState.profile ? AppState.profile.playerName : '';

  const rowsHtml = filtered
    .map((entry, idx) => {
      const rankClass = idx < 3 ? 'rank-top' : '';
      const highlight = entry.playerName === currentPilot ? 'current-player-row' : '';
      const diffText = DIFFICULTY_LABELS[entry.difficulty] || entry.difficulty;

      return `
        <tr class="${highlight}">
          <td class="rank-num ${rankClass}">${idx + 1}</td>
          <td><strong>${entry.playerName}</strong></td>
          <td>${entry.carName}</td>
          <td><span class="diff-pill ${entry.difficulty}">${diffText}</span></td>
          <td class="mono">${formatTime(entry.duration)}</td>
          <td class="mono">${entry.dodged}</td>
          <td class="mono"><strong>${entry.score}</strong></td>
          <td class="muted">${entry.date}</td>
        </tr>
      `;
    })
    .join('');

  $('#leaderboard-body').html(rowsHtml);
}

function bindEvents() {
  $('.nav-btn').on('click', function () {
    const target = $(this).data('section');
    switchSection(target);
  });

  $('#brand-home').on('click', () => switchSection('section-register'));

  // jQuery slideToggle ეფექტი წესების პანელზე
  $('#toggle-rules-btn').on('click', () => {
    $('#rules-panel').slideToggle(220);
  });

  $('#btn-go-garage').on('click', () => switchSection('section-garage'));


  $('#filter-class, #filter-drive').on('change', renderGarage);
  $('#filter-search').on('input', renderGarage);

  $('#btn-reset-garage-filters').on('click', () => {
    $('#filter-class').val('all');
    $('#filter-drive').val('all');
    $('#filter-search').val('');
    renderGarage();
  });


  $('#cars-grid').on('click', '.car-card', function () {
    const carId = $(this).data('car-id');
    AppState.selectedCarId = carId;
    saveSelectedSetup(AppState.selectedCarId, AppState.selectedDifficultyId);

    $('.car-card').removeClass('selected');
    $(this).addClass('selected');
    renderSelectedCarDetails();

    const car = AppState.cars.find((c) => c.id === carId);
    if (car) notify('info', `არჩეულია: ${car.name}`);
  });

  // სირთულის არჩევა
  $('#difficulty-list').on('click', '.diff-option', function () {
    const diffId = $(this).data('diff-id');
    AppState.selectedDifficultyId = diffId;
    saveSelectedSetup(AppState.selectedCarId, AppState.selectedDifficultyId);

    $('.diff-option').removeClass('active');
    $(this).addClass('active');
  });

  $('#btn-launch-race').on('click', () => {
    if (!AppState.profile) {
      notify('warning', 'სურვილის შემთხვევაში შეგიძლიათ დარეგისტრირდეთ პილოტის გვერდზე');
    }
    switchSection('section-race');
  });

  // რბოლის მართვის ღილაკები
  const startNewRun = () => {
    $('#race-start-overlay, #race-pause-overlay, #race-gameover-overlay').fadeOut(160);
    AppState.game.start();
  };

  $('#btn-start-game, #btn-restart-hud, #btn-gameover-restart, #btn-pause-restart').on('click', startNewRun);

  const togglePauseUI = () => {
    if (!AppState.game || !AppState.game.isRunning) return;
    const paused = AppState.game.togglePause();
    if (paused) {
      $('#race-pause-overlay').fadeIn(150);
    } else {
      $('#race-pause-overlay').fadeOut(150);
    }
  };

  $('#btn-toggle-pause, #btn-resume-game').on('click', togglePauseUI);
  $('#btn-back-garage').on('click', () => switchSection('section-garage'));
  $('#btn-gameover-lb').on('click', () => switchSection('section-leaderboard'));

  // R კლავიში სწრაფი გადატვირთვისთვის
  $(window).on('keydown', (e) => {
    if (e.code === 'KeyR' && $('#section-race').is(':visible')) {
      if (AppState.game && !AppState.game.isRunning) {
        startNewRun();
      }
    }
  });

  // მობილურის სენსორული ღილაკები
  const bindTouchControl = (selector, keyName) => {
    $(selector)
      .on('pointerdown touchstart', (e) => {
        e.preventDefault();
        if (AppState.game) AppState.game.setTouchKey(keyName, true);
      })
      .on('pointerup pointerleave touchend touchcancel', () => {
        if (AppState.game) AppState.game.setTouchKey(keyName, false);
      });
  };

  bindTouchControl('#touch-left', 'left');
  bindTouchControl('#touch-right', 'right');
  bindTouchControl('#touch-nitro', 'nitro');

  // რეიტინგის ფილტრები
  $('#lb-filter-difficulty, #lb-sort').on('change', renderLeaderboard);
  $('#lb-filter-search').on('input', renderLeaderboard);

  $('#btn-reset-scores').on('click', () => {
    clearUserScores();
    renderLeaderboard();
    notify('info', 'თქვენი შენახული შედეგები გასუფთავდა');
  });
}

// აპლიკაციის ინიციალიზაცია
async function initApp() {
  try {
    const { data } = await loadGameData('./data/gameData.json');

    AppState.cars = data.cars;
    AppState.difficulties = data.difficulties;
    AppState.obstacles = data.obstacles;
    AppState.seedLeaderboard = data.leaderboard;

    const savedSetup = getSavedSetup();
    AppState.selectedCarId = savedSetup.carId;
    AppState.selectedDifficultyId = savedSetup.difficultyId;

    const savedProfile = getSavedProfile();
    if (savedProfile) {
      AppState.profile = savedProfile;
      applySavedProfileToUI(savedProfile);
    }

    AppState.game = new RacingGame('race-canvas', AppState.obstacles, {
      onHudUpdate: updateHudDisplay,
      onGameOver: handleGameOver,
      onPauseKey: () => $('#btn-toggle-pause').trigger('click')
    });

    initRegistrationForm();
    bindEvents();
    renderGarage();
    renderSelectedCarDetails();
    renderDifficulties();
    renderObstacleLegend();
    renderLeaderboard();
    syncRaceSetup();
  } catch (err) {
    console.error(err);
    showGlobalError('აპლიკაციის ჩატვირთვისას მოხდა შეცდომა. სცადეთ გვერდის განახლება.');
  }
}

$(document).ready(() => {
  initApp();
});
