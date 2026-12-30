'use strict';
// タイトル・編成・ステージ選択画面
// index.html の defer スクリプト順で読み込む。共有する定義は README.md を参照。
  // ---------------------------------------------------------------------------
  // SCREENS: title / formation / stage select / battle
  // ---------------------------------------------------------------------------
  const SCREEN_NAMES = ['title', 'mycharacters', 'gacha', 'chipforge', 'medal', 'missions', 'rewards', 'category', 'formation', 'character', 'stage', 'battle', 'maker'];

  // ステージメーカーのテストプレイ中だけ使うチーム（maker.js）。テスト開始時に本来のチームをここへ退避し、戦闘画面を出る時に戻す。
  let makerSavedTeam = null;
  function showScreen(name, options = {}) {
    if (!SCREEN_NAMES.includes(name)) return;
    if (screen === 'battle' && name !== 'battle') cancelAim();
    if (name !== 'battle' && makerSavedTeam) { team = makerSavedTeam; makerSavedTeam = null; }
    screen = name;
    SCREEN_NAMES.forEach(n => { const el = $(`screen-${n}`); if (el) el.hidden = n !== name; });
    document.body.dataset.screen = name;
    if (name === 'mycharacters') renderMyCharacters();
    if (name === 'gacha') renderGacha();
    if (name === 'chipforge') renderChipForge();
    if (name === 'medal') renderMedalExchange();
    if (name === 'missions') renderMissions();
    if (name === 'rewards') renderRewards();
    if (name === 'formation') renderFormationMissionBadge();
    if (name === 'category') renderCategorySelect();
    if (name === 'formation') renderFormation();
    if (name === 'character') { renderCharacterDetail(); setCharacterNote(''); }
    if (name === 'stage') renderStageSelect();
    if (name === 'battle') resize();
    if (options.focus !== false) {
      const target = { mycharacters: $('mycharacters-heading'), gacha: $('gacha-heading'), chipforge: $('chipforge-heading'), medal: $('medal-heading'), missions: $('missions-heading'), rewards: $('rewards-heading'), title: $('title-start'), category: $('category-heading'), formation: $('formation-heading'), character: $('character-heading'), stage: $('stage-heading'), battle: canvas, maker: $('maker-heading') }[name];
      if (target) target.focus({ preventScroll: true });
    }
    if (options.scroll !== false) window.scrollTo(0, 0);
  }

  function startBattle(stageId) {
    if (!isStageUnlocked(stageId)) return;
    team = team.filter(isCharacterUnlocked);
    if (!team.length) { formationReturn = 'stage'; showScreen('formation'); return; }
    selectedStageId = (STAGE_BY_ID[stageId] || STAGES[0]).id;
    playStage(STAGE_BY_ID[selectedStageId]);
  }

  function playStage(stage) {
    if (!stage.maker && !isStageUnlocked(stage.id)) return;
    if (!stage.maker) team = team.filter(isCharacterUnlocked); // メーカーのテストプレイは未解放キャラも編成できる（デバッグ用）
    if (!team.length) { formationReturn = "stage"; showScreen("formation"); return; }
    currentStage = stage;
    previousTime = 0;
    resetGame();
    showScreen('battle', { focus: false });
    canvas.focus({ preventScroll: true });
  }

  function leaveBattle(destination = 'stage') {
    cancelAim();
    hideOverlay();
    showScreen(currentStage.maker ? 'maker' : destination);
  }

  // Re-render a screen but keep keyboard focus on the same control.
  const FOCUS_KEYS = [['toggle', 'data-toggle'], ['detailToggle', 'data-detail-toggle'], ['move', 'data-move'], ['remove', 'data-remove'], ['stage', 'data-stage']];
  function rerenderKeepingFocus(root, render) {
    const active = document.activeElement;
    let selector = null;
    if (active && root.contains(active)) {
      for (const [key, attr] of FOCUS_KEYS) {
        if (active.dataset[key] !== undefined) {
          selector = `[${attr}="${active.dataset[key]}"]` + (key === 'move' ? `[data-dir="${active.dataset.dir}"]` : '');
          break;
        }
      }
    }
    render();
    if (selector) {
      const next = root.querySelector(selector);
      if (next && !next.disabled) next.focus({ preventScroll: true });
    }
  }

  // チームHP：全員のHPの合計＋チームHPの強化（chips.js の teamHpBonus）
  const teamHp = (ids, level) => ids.length ? ids.reduce((sum, id) => sum + chipCharacter(CHAR_BY_ID[id],ids).hp, teamHpBonus(level)) : 0;

  function formationCharacterAvatarHTML(character, extra = '') {
    if (getStageSettings().imageReplacement && character.replacementImage) {
      return `<span class="replacement-avatar"><span class="replacement-avatar-fallback">${shapeHTML(character, extra)}</span><img class="replacement-avatar-image" src="${escapeHTML(character.replacementImage)}" alt=""></span>`;
    }
    return shapeHTML(character, extra);
  }

  function statRow(label, value, max) {
    return `<div class="stat-row"><dt>${label}</dt><dd><span class="stat-value">${fmt(value)}</span><span class="stat-bar"><i style="width:${Math.min(100, Math.round(value / max * 100))}%"></i></span></dd></div>`;
  }

  function formationFriendPower(character, friendship) {
    return Math.round(friendship.power * (character.chipFriendMultiplier || 1) * friendBoost(character) * (character.battleStyle === 'artillery' ? 2 : 1));
  }

  function setFormationNote(message) {
    setText('formation-note', message || '');
  }

  const ABILITY_FILTERS=['ability','ability2','ability3','ability4'];
  const rosterFilters={shot:'',style:'',source:'',form:'',ability:'',ability2:'',ability3:'',ability4:'',friendship:'',status:''};
  // 入手方法（絞り込み）：マイキャラはEXクリアで入手するのでクリア報酬に入る
  const characterSource=id=>isMedalExchangeCharacter(id)?'medal':isChipExchangeCharacter(id)?'chip':isGachaCharacter(id)?'gacha':CHARACTER_UNLOCKS[id]?'clear':'initial';
  function filteredCharacters(){return CHARACTERS.filter(c=>(!rosterFilters.shot||c.shotType===rosterFilters.shot)&&(!rosterFilters.style||c.battleStyle===rosterFilters.style)&&(!rosterFilters.source||characterSource(c.id)===rosterFilters.source)&&(!rosterFilters.form||isUltimateCharacter(c.id)===(rosterFilters.form==='ultimate'))&&ABILITY_FILTERS.every(key=>!rosterFilters[key]||c.abilities.some(id=>baseAbilityId(id)===rosterFilters[key]))&&(!rosterFilters.friendship||[c.friendship,c.secondary].some(f=>f?.kind===rosterFilters.friendship))&&(!rosterFilters.status||[c.friendship,c.secondary].some(f=>f&&friendshipGivesStatus(f.kind,rosterFilters.status)))).map((c,i)=>({c,i,g:rosterGroup(c)})).sort((a,b)=>a.g-b.g||a.i-b.i).map(x=>x.c);}
  // 編成画面のキャラ一覧の並び：通常 → ガチャ → チップ交換 → メダル交換 → アルティメット → マイキャラ（各グループ内は元の順番）。v16 / v18 / v26 / v34
  // アルティメットの中は EX報酬 → スペシャルステージ報酬 → ディープ報酬 → ガチャ → チップ交換 → メダル交換 の順（v26 / v34）。
  // ガチャキャラは、通常・アルティメットそれぞれの中で Vol.1 → Vol.2 → … の順（js/gacha.js の GACHA_VOLUMES の並び。12/30 ユーザー指定）。
  const gachaOrder=id=>GACHA_CHARACTER_IDS.indexOf(id)*.0001;
  function rosterGroup(c){
    if(MY_CHARACTER_IDS.includes(c.id))return 9;
    if(isUltimateCharacter(c.id)){
      const unlock=CHARACTER_UNLOCKS[c.id]||'';
      return isMedalExchangeCharacter(c.id)?7.45:isChipExchangeCharacter(c.id)?7.4:isGachaCharacter(c.id)?7.3+gachaOrder(c.id):unlock.endsWith('-EX')?7:unlock.startsWith('S-')?7.1:STAGE_BY_ID[unlock]?.category==='deep'?7.2:7.5;
    }
    return isMedalExchangeCharacter(c.id)?3:isChipExchangeCharacter(c.id)?2:isGachaCharacter(c.id)?1+gachaOrder(c.id):0;
  }
  // 入手方法のバッジ：GACHA（青）／ CHIP（緑・v34）／ MEDAL（紫・v34）
  const sourceBadgeHTML=id=>isGachaCharacter(id)?'<b class="gacha-badge">GACHA</b>':isChipExchangeCharacter(id)?'<b class="gacha-badge chip-badge">CHIP</b>':isMedalExchangeCharacter(id)?'<b class="gacha-badge medal-badge">MEDAL</b>':'';
  // 編成画面の「ミッション」「受け取り・コード」ボタン：受け取れる報酬の件数を表示（v34・v46）
  function renderFormationMissionBadge(){const n=pendingMissionCount(),b=$('formation-missions');if(b)b.textContent='ミッション'+(n?'（'+n+'）':'');const r=pendingRewardCount(),rb=$('formation-rewards');if(rb)rb.textContent='受け取り・コード'+(r?'（'+r+'）':'');}
  const baseAbilityId=id=>Object.keys(SUPER_ANTI).find(base=>SUPER_ANTI[base]===id)||id.replace(/(EL|M|L)$/,suffix=>ABILITIES[id.slice(0,-suffix.length)]?'':suffix);
  const filterAbilityName=id=>SUPER_ANTI[id]?ABILITIES[id][0]+'/'+ABILITIES[SUPER_ANTI[id]][0]:[ABILITIES[id][0],...['M','L','EL'].filter(rank=>ABILITIES[id+rank])].join('/');
  const abilityIds=[...new Set(CHARACTERS.flatMap(c=>c.abilities).map(baseAbilityId))];
  const mainGimmickOrder=['adw','agb','aw','ms','ab','antiWind','asw','adl','afp','asf','apdw'];
  const sortAbilityIds=(a,b)=>{
    const mainA=mainGimmickOrder.indexOf(a),mainB=mainGimmickOrder.indexOf(b);
    if(mainA!==-1||mainB!==-1)return (mainA===-1?Infinity:mainA)-(mainB===-1?Infinity:mainB);
    return filterAbilityName(a).localeCompare(filterAbilityName(b),'ja');
  };
  abilityIds.sort(sortAbilityIds);
  const group=id=>mainGimmickOrder.includes(id)||id==='ab'||id==='afp'?'メインギミック':ABILITIES[id][0].includes('キラー')?'キラー':'その他';
  const abilityOptions=['メインギミック','キラー','その他'].map(label=>'<optgroup label="'+label+'">'+abilityIds.filter(id=>group(id)===label).map(id=>'<option value="'+id+'">'+filterAbilityName(id)+'</option>').join('')+'</optgroup>').join('');
  for(const key of ABILITY_FILTERS)$('filter-'+key).innerHTML+=abilityOptions;
  $('filter-friendship').innerHTML+=[...new Set(CHARACTERS.flatMap(c=>[c.friendship.kind,c.secondary.kind]))].sort((a,b)=>FRIENDSHIP_KINDS[a].name.localeCompare(FRIENDSHIP_KINDS[b].name,'ja')).map(id=>'<option value="'+id+'">'+FRIENDSHIP_KINDS[id].name+'</option>').join('');
  for(const key of Object.keys(rosterFilters))$('filter-'+key).addEventListener('change',event=>{
    rosterFilters[key]=event.target.value;renderFormation();
  });
  $('filter-reset').addEventListener('click',()=>{for(const key of Object.keys(rosterFilters)){rosterFilters[key]='';$('filter-'+key).value='';}renderFormation();});
  // チームHPの強化欄（12/30）：「チームHP」を押すと開閉。中身はキャラの育成と同じ欄（chips.js の growthEditor）
  let teamGrowthOpen = false;
  const setTeamGrowthNote = message => setText('team-growth-status', message || '');
  function renderTeamGrowth() {
    $('team-growth').hidden = !teamGrowthOpen;
    $('team-growth-toggle').setAttribute('aria-expanded', teamGrowthOpen);
    if (!teamGrowthOpen) { $('team-growth-body').innerHTML = ''; return; }
    if (!$('team-growth-body').firstChild) {
      $('char-detail').innerHTML = ''; // 育成欄は同時に1つだけ
      $('team-growth-body').innerHTML = growthEditor('team');
    }
    syncGrowth();
  }
  $('team-growth-toggle').addEventListener('click', () => { teamGrowthOpen = !teamGrowthOpen; setTeamGrowthNote(''); renderTeamGrowth(); });
  function renderFormation() {
    setText('formation-count', `${team.length} / ${MAX_TEAM}`);
    setText('formation-hp', fmt(teamHp(team)));
    setText('team-growth-level', `Lv.${teamGrowthLevel()}（+${fmt(teamHpBonus())}）`);
    renderTeamGrowth();
    const confirm = $('formation-confirm');
    if (confirm) confirm.disabled = team.length < 1;
    if (!team.length) setFormationNote('編成が空です。1体以上選ぶと「この編成で決定」を押せます。');

    $('team-slots').innerHTML = Array.from({ length: MAX_TEAM }, (_, i) => {
      const id = team[i];
      if (!id) return `<li class="team-slot is-empty"><span class="slot-order">${i + 1}</span><span class="slot-empty">空き</span></li>`;
      const c = CHAR_BY_ID[id];
      return `<li class="team-slot${id === selectedCharId ? ' is-selected' : ''}" style="${colorVars(c.color)}">
        <button type="button" class="slot-body" data-inspect="${id}" aria-label="${escapeHTML(c.name)}の詳細（${i + 1}番手）">
          <span class="slot-order">${i + 1}</span><span class="slot-avatar">${formationCharacterAvatarHTML(c)}</span>
          <span class="slot-name">${escapeHTML(c.name)}<small>${escapeHTML(c.kana)}</small><small class="char-level">${levelText(characterLevel(id))}</small></span>
        </button>
        <span class="slot-tools">
          <button type="button" data-move="${i}" data-dir="-1" aria-label="${escapeHTML(c.name)}を前に出す"${i === 0 ? ' disabled' : ''}>◀</button>
          <button type="button" data-move="${i}" data-dir="1" aria-label="${escapeHTML(c.name)}を後ろに下げる"${i === team.length - 1 ? ' disabled' : ''}>▶</button>
          <button type="button" data-remove="${id}" aria-label="${escapeHTML(c.name)}を編成から外す">×</button>
        </span></li>`;
    }).join('');

    const matches=filteredCharacters();setText('filter-count',matches.length+' / '+CHARACTERS.length+'体');
    $('roster').innerHTML = matches.map(c => {
      const inTeam = team.includes(c.id);
      const full = !inTeam && team.length >= MAX_TEAM;
      return `<div class="roster-card${inTeam ? ' in-team' : ''}${c.id === selectedCharId ? ' is-selected' : ''}" style="${colorVars(c.color)}">
        <button type="button" class="roster-main" data-inspect="${c.id}" aria-label="${escapeHTML(c.name)}の詳細">
          <span class="roster-avatar">${formationCharacterAvatarHTML(c)}</span>
          <span class="roster-name">${escapeHTML(c.name)}${isUltimateCharacter(c.id)?'<b class="ult-badge">ULT</b>':''}${sourceBadgeHTML(c.id)}<small>${escapeHTML(c.kana)}</small></span>
          <span class="roster-meta">${c.type}<b class="char-level">${levelText(characterLevel(c.id))}</b></span>
          <span class="roster-abilities">${abilityNames(c)}</span>
          <span class="roster-friend"><span>主：${friendshipTitle(c.friendship)}</span><span>副：${friendshipTitle(c.secondary)}</span></span>
        </button>
        <span class="roster-actions"><button type="button" class="roster-toggle" data-toggle="${c.id}"${full || !isCharacterUnlocked(c.id) ? ' disabled' : ''}>${!isCharacterUnlocked(c.id) ? characterUnlockText(c.id) : inTeam ? '外す' : full ? '満員' : '加える'}</button>
        <button type="button" class="roster-toggle roster-detail" data-detail="${c.id}">詳細</button></span>
      </div>`;
    }).join('');

    if(!matches.length)$('roster').innerHTML='<p class="roster-empty">条件に合うキャラクターがいません。絞り込み条件を変更してください。</p>';
    syncReplacementAvatars();
  }

  // キャラ詳細画面（12/30。編成画面の右側にあった表示を移動）：アビリティ・友情・ステータス・チップの装備と、育成（chips.js の growthEditor）
  let formationScroll = 0;
  function openCharacterDetail(id) {
    selectedCharId = id;
    formationScroll = window.scrollY;
    showScreen('character');
  }
  function closeCharacterDetail() {
    showScreen('formation', { focus: false, scroll: false });
    window.scrollTo(0, formationScroll);
    ($('roster').querySelector(`[data-detail="${selectedCharId}"]`) || $('formation-heading')).focus({ preventScroll: true });
  }
  const setCharacterNote = message => setText('character-status', message || '');
  function renderCharacterDetail() {
    if (!CHAR_BY_ID[selectedCharId]) selectedCharId = team[0] || CHARACTERS[0].id;
    const c = chipCharacter(CHAR_BY_ID[selectedCharId],team.includes(selectedCharId)?team:[...team,selectedCharId]);
    const f = c.friendship;
    const inTeam = team.includes(c.id);
    const full = !inTeam && team.length >= MAX_TEAM;
    const detail = $('char-detail');
    $('team-growth-body').innerHTML = '';
    detail.setAttribute('style', colorVars(c.color));
    detail.innerHTML = `
      <div class="detail-head"><span class="detail-avatar">${formationCharacterAvatarHTML(c, 'big')}</span>
        <div><h3>${escapeHTML(c.name)}${isUltimateCharacter(c.id)?'<b class="ult-badge">ULTIMATE</b>':''}${sourceBadgeHTML(c.id)}<small>${escapeHTML(c.kana)}</small></h3><div class="detail-type"><b class="char-level">${levelText(characterLevel(c.id))}</b>${c.type}<details class="type-help"><summary aria-label="撃種と戦型の説明">？</summary><p>${BATTLE_STYLES[c.battleStyle]}<br>${isPiercing(c)?"敵を貫通して移動。":"敵に当たると反射。"} 敵接触後の速度：${Math.round(enemyHitRetention(c)*100)}%。</p></details></div></div></div>
      <div class="detail-columns"><div>
      <dl class="stat-list">${statRow('HP', c.hp, 8000)}${statRow('攻撃', c.atk, 2500)}${statRow('スピード', c.speed, 600)}</dl>
      <div class="ability-box">${c.abilities.map(id=>'<p><strong>'+ABILITIES[id][0]+'</strong><br>'+ABILITIES[id][1]+'</p>').join('')}</div>
      <div class="friend-box"><p class="friend-label">友情コンボ</p><p class="friend-name">${friendshipTitle(f)} <span class="friend-power">基礎威力 ${formationFriendPower(c, f)}</span></p><p class="friend-desc">${FRIENDSHIP_KINDS[f.kind].describe(f)}</p></div>
      <div class="friend-box"><p class="friend-label">副友情コンボ</p><p class="friend-name">${friendshipTitle(c.secondary)} <span class="friend-power">基礎威力 ${formationFriendPower(c, c.secondary)}</span></p><p class="friend-desc">${FRIENDSHIP_KINDS[c.secondary.kind].describe(c.secondary)}</p></div>
      ${isCharacterUnlocked(c.id) ? ultimateEditor(c) : ''}</div>
      <div>${isCharacterUnlocked(c.id) ? growthEditor(c.id) + chipEditor(c) : ''}
      <button type="button" class="${inTeam ? 'outline-button' : 'primary-button'} wide-button" data-detail-toggle="${c.id}"${full || !isCharacterUnlocked(c.id) ? ' disabled' : ''}>${!isCharacterUnlocked(c.id) ? characterUnlockText(c.id) : inTeam ? '編成から外す' : full ? '編成がいっぱいです' : '編成に加える'}</button></div></div>`;
    syncGrowth();
    syncReplacementAvatars();
  }

  function syncReplacementAvatars() {
    document.querySelectorAll('.replacement-avatar-image').forEach(image => {
      const fallback = image.previousElementSibling;
      const hideFallback = () => { fallback.hidden = true; };
      const removeBrokenImage = () => { image.remove(); };
      if (image.complete) {
        if (image.naturalWidth) hideFallback();
        else removeBrokenImage();
      } else {
        image.addEventListener('load', hideFallback, { once: true });
        image.addEventListener('error', removeBrokenImage, { once: true });
      }
    });
  }

  function toggleMember(id) {
    if (!isCharacterUnlocked(id)) { setFormationNote(isMedalExchangeCharacter(id) ? "メダル交換画面でメダル"+MEDAL_EXCHANGE_COSTS[id]+"枚と交換すると編成できます。" : isChipExchangeCharacter(id) ? "チップ生成画面でチップの欠片"+CHIP_EXCHANGE_COSTS[id]+"個と交換すると編成できます。" : isGachaCharacter(id) ? "ガチャで入手すると編成できます。" : STAGE_BY_ID[CHARACTER_UNLOCKS[id]]?.secretCode ? characterUnlockText(id) : CHARACTER_UNLOCKS[id] + "クリアで解放されます。"); return; }
    const index = team.indexOf(id);
    if (index >= 0) {
      team.splice(index, 1);
    } else {
      if (team.length >= MAX_TEAM) { setFormationNote(`編成は最大${MAX_TEAM}体までです。`); return; }
      team.push(id);
    }
    setFormationNote('');
    saveTeam();
  }

  function moveMember(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= team.length) return;
    [team[index], team[target]] = [team[target], team[index]];
    saveTeam();
  }

  function confirmFormation() {
    if (!team.length) { setFormationNote('編成が空です。1体以上選んでください。'); return; }
    saveTeam();
    setFormationNote('');
    showScreen(formationReturn);
  }

  const formationScreen = $('screen-formation');
  if (formationScreen) {
    formationScreen.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || button.disabled || !formationScreen.contains(button)) return;
      const detailId = button.dataset.detail || button.dataset.inspect;
      if (detailId) { openCharacterDetail(detailId); return; }
      rerenderKeepingFocus(formationScreen, () => {
        if (button.dataset.toggle) toggleMember(button.dataset.toggle);
        else if (button.dataset.move !== undefined) moveMember(Number(button.dataset.move), Number(button.dataset.dir));
        else if (button.dataset.remove) toggleMember(button.dataset.remove);
        else return;
        renderFormation();
      });
    });
  }
  $('character-back').addEventListener('click', closeCharacterDetail);
  $('char-detail').addEventListener('click', event => {
    const button = event.target.closest('[data-detail-toggle]');
    if (!button || button.disabled) return;
    rerenderKeepingFocus($('char-detail'), () => { toggleMember(button.dataset.detailToggle); renderCharacterDetail(); });
  });
  if ($('formation-confirm')) $('formation-confirm').addEventListener('click', confirmFormation);

  const chapterSelections={};
  // ディープは10層ごとのタブ（D1＝第1〜10層「1~10」、D2＝第11〜20層「11~20」…）
  const deepGroup=stage=>'D'+Math.ceil(stage.floor/10);
  const deepGroupLabel=id=>{const g=Number(id.slice(1));return ((g-1)*10+1)+'~'+(g*10);};
  function selectChapter(chapter,focus=false){
    if (!isChapterUnlocked(chapter)) return;
    chapterSelections[STAGE_BY_ID[selectedStageId]?.category==='deep'?deepGroup(STAGE_BY_ID[selectedStageId]):selectedStageId.split('-')[0]]=selectedStageId;
    selectedStageId=chapterSelections[chapter]||STAGES.find(s=>chapter.startsWith('D')?s.category==='deep'&&deepGroup(s)===chapter:!s.category&&s.id.split('-')[0]===chapter||chapter==='S'&&s.category==='special').id;
    renderStageSelect();if(focus)$('chapter-tab-'+chapter).focus();
  }
  // ギミック名は赤（危険）→青（強化）→灰色（その他）の順に、色を付けて表示する。
  const gimmickListHTML=stage=>{const entries=stageGimmickEntries(stage);return entries.length?entries.map(e=>'<span class="gimmick-'+e.tone+'">'+e.name+'</span>').join('<span class="gimmick-sep">・</span>'):'ギミックなし';};
  const GIMMICK_ANTI_ABILITIES=[
    ['ダメージウォール','adw'],['重力バリア','agb'],['地雷','ms'],['ウィンド','antiWind'],
    ['減速壁','asw'],['ダメージライン','adl'],['フレアピラー','afp'],['減速床','asf'],['ブロック','ab'],['ワープ','aw'],['減攻壁','apdw'],
  ];
  // 赤文字のギミックごとの条件（対応するアビリティ、または撃種。対応がないものは null）
  function gimmickRequirements(stage){
    const redGimmicks=stageGimmickEntries(stage).filter(entry=>entry.tone==='red');
    return redGimmicks.map(entry=>{
      const match=GIMMICK_ANTI_ABILITIES.find(([name])=>entry.name.startsWith(name));
      if(match)return {ability:match[1]};
      if(entry.name.startsWith('反射制限'))return {shotType:'pierce'};
      if(entry.name.startsWith('貫通制限'))return {shotType:'reflect'};
      return null;
    });
  }
  // キャラが対応している赤文字のギミックの数（ステージメーカーの自動編成で使う）
  function coveredGimmickCount(character,requirements){
    const abilities=new Set(character.abilities.map(baseAbilityId)),shotTypes=new Set(requirements.map(requirement=>requirement?.shotType).filter(Boolean));
    return requirements.filter(requirement=>requirement&&(requirement.ability?abilities.has(requirement.ability):shotTypes.size>1||requirement.shotType===character.shotType)).length;
  }
  function recommendedCharacters(stage){
    const requirements=gimmickRequirements(stage);
    if(!requirements.length||requirements.some(requirement=>!requirement))return [];
    return CHARACTERS.filter(character=>coveredGimmickCount(character,requirements)===requirements.length);
  }
  const stageRecommendationsHTML=stage=>{
    const characters=recommendedCharacters(stage);
    const groupHTML=(shotType,label)=> {
      const members=characters.filter(character=>character.shotType===shotType);
      return members.length?`<section class="stage-recommendation-group" data-shot-type="${shotType}"><strong>${label}</strong>
        <div class="stage-recommendation-list">${members.map(c=>`<span class="stage-recommendation${isCharacterUnlocked(c.id)?'':' is-unowned'}" data-character="${c.id}" title="${escapeHTML(c.name)}（${label}${isCharacterUnlocked(c.id)?'':'・未所持'}）"><span class="roster-avatar" style="${colorVars(c.color)}">${formationCharacterAvatarHTML(c)}</span><span>${escapeHTML(c.kana)}</span></span>`).join('')}</div></section>`:'';
    };
    return `<div class="stage-recommendations"><button type="button" class="stage-recommendation-toggle" aria-expanded="false" aria-controls="stage-recommendation-panel">適正キャラ</button>
      <div class="stage-recommendation-panel" id="stage-recommendation-panel" hidden>${characters.length?
      `${groupHTML('reflect','反射')}${groupHTML('pierce','貫通')}`:
      '<span class="stage-recommendation-empty">全ギミック対応キャラなし</span>'}</div></div>`;
  };
  const DIFFICULTY_STAR_POINTS='12.00,2.00 14.59,9.04 22.08,9.32 16.18,13.96 18.23,21.18 12.00,17.00 5.77,21.18 7.82,13.96 1.92,9.32 9.41,9.04';
  function stageDifficultyHTML(stage){
    const level=STAGE_DIFFICULTIES[stage.id];
    if(!Number.isInteger(level)||level<1||level>7)return '<span class="stage-difficulty is-unset">難易度未設定</span>';
    // 難易度7（12/14 ユーザー指定）：黒枠の赤星。文字の影だと枠が太くにじむので、星を1つずつ SVG で描く
    const stars=level===7?('<svg class="difficulty-star" viewBox="0 0 24 24" aria-hidden="true"><polygon points="'+DIFFICULTY_STAR_POINTS+'"/></svg>').repeat(level):'★'.repeat(level);
    return '<span class="stage-difficulty difficulty-'+level+'" aria-label="難易度 '+level+' / 7">'+stars+'</span>';
  }
  function renderStageSelect() {
    if (!STAGE_BY_ID[selectedStageId]) selectedStageId = STAGES[0].id;
    const category=STAGE_BY_ID[selectedStageId].category||'normal';
    const deep=category==='deep';
    const chapter=deep?deepGroup(STAGE_BY_ID[selectedStageId]):selectedStageId.split('-')[0];
    const special=STAGE_BY_ID[selectedStageId].category==='special';
    const chapters=deep?[...new Set(STAGES.filter(s=>s.category==='deep').map(deepGroup))]:[...new Set(STAGES.filter(s=>(s.category||'normal')===category).map(s=>s.id.split('-')[0]))];
    $('chapter-tabs').innerHTML=chapters.map(id=>'<button type="button" role="tab" id="chapter-tab-'+id+'" data-chapter="'+id+'" aria-controls="stage-panel" aria-selected="'+(id===chapter)+'" tabindex="'+(id===chapter?0:-1)+'"'+(isChapterUnlocked(id)?'':' disabled title="'+(id.startsWith('D')?'第'+((Number(id.slice(1))-1)*10)+'層クリアで解放':'合計'+((Number(id)-1)*4)+'ステージクリアで解放')+'"')+'>'+(id.startsWith('D')?deepGroupLabel(id):id==='S'?'スペシャル':'第'+id+'章')+(isChapterUnlocked(id)?'':' 🔒')+'</button>').join('');
    setText('chapter-progress', `合計 ${totalClearCount()} ステージ CLEAR（EX含む） ｜ ${Number(chapter)<10 ? '合計'+(Number(chapter)*4)+'クリアで第'+(Number(chapter)+1)+'章解放 ｜ ' : ''}この章の通常ステージ ${chapterClearCount(chapter)} / ${chapterStages(chapter).length}：全てクリアでEX解放`);
    if(deep)setText('chapter-progress','前の層をクリアすると、次の層へ進めます。');
    if(special)setText('chapter-progress','高難易度チャレンジ ｜ スペシャルステージ');
    $('stage-panel').setAttribute('aria-labelledby','chapter-tab-'+chapter);
    $('stage-list').innerHTML = STAGES.filter(s=>isStageListed(s)&&(deep?s.category==='deep'&&deepGroup(s)===chapter:(s.category||'normal')===category&&s.id.split('-')[0]===chapter)).map(stage => {
      const selected = stage.id === selectedStageId;
      const bestScore = loadBest(stage.id);
      return `<button type="button" class="stage-card${selected ? ' is-selected' : ''}" role="listitem" data-stage="${stage.id}" aria-pressed="${selected}">
        <span class="stage-identity"><span class="stage-number">${stage.id}</span>${stageDifficultyHTML(stage)}</span>
        <span class="stage-body"><strong>${deep?stage.name:'STAGE '+stage.id}</strong><span class="stage-name">${stage.name}</span>
        <small>${stage.waves.length}ウェーブ ／ ${isStageCleared(stage.id) ? "CLEAR ✓" : isStageUnlocked(stage.id) ? "未クリア" : '🔒 '+stageUnlockText(stage)}</small></span>
        <span class="stage-best"><small>BEST</small>${String(bestScore).padStart(6, '0')}</span></button>`;
    }).join('');

    const stage = STAGE_BY_ID[selectedStageId];
    $('stage-start').disabled = !isStageUnlocked(stage.id);
    $('stage-detail').innerHTML = `<div class="stage-detail-top"><div><div class="section-label"><h3>${deep?stage.name:'STAGE '+stage.id}</h3><span class="tag">${stage.waves.length} WAVES</span></div>
      <p class="stage-detail-name">${stage.name}</p></div>${stageRecommendationsHTML(stage)}</div>${stageReward(stage.id) ? `<p class="stage-reward">${isStageCleared(stage.id) ? "獲得済み" : "初回クリア報酬"}：${escapeHTML(stageRewardText(stage.id))}</p>` : ""}<p class="stage-reward">ストーン：初クリア ×${firstClearStones(stage)}（${!isStageCleared(stage.id) ? "未獲得" : uncollectedFirstClearStages().includes(stage.id) ? "ガチャ画面で一括習得" : "獲得済み"}）${stageClearStones(stage) ? " ／ クリアごと ×"+stageClearStones(stage) : ""}</p>${!isStageUnlocked(stage.id) ? '<p>🔒 '+stageUnlockText(stage)+'</p>' : ""}<p class="style-ability stage-gimmicks">${gimmickListHTML(stage)}</p>
      <ol class="stage-waves">${stage.waves.map((w, i) => `<li><span>${pad2(i + 1)}</span>${w.name}${w.bossPhase ? '<em>BOSS '+w.bossPhase+'/'+stage.waves.filter(w=>w.bossPhase).length+'</em>' : w.enemies.some(e => e.boss) ? '<em>BOSS</em>' : ''}</li>`).join('')}</ol>`;

    $('stage-team').innerHTML = team.map(id => { const c = CHAR_BY_ID[id]; return `<span class="stage-team-member" style="${colorVars(c.color)}" title="${escapeHTML(c.name)}"><span class="roster-avatar">${formationCharacterAvatarHTML(c)}</span><span>${escapeHTML(c.name)}</span></span>`; }).join('');
    setText('stage-team-hp', `HP ${fmt(teamHp(team))}`);
    const settings = getStageSettings();
    $('stage-setting-invincible').checked = settings.invincible;
    $('stage-setting-power').checked = settings.powerBonus;
    $('stage-setting-laser-generator').checked = settings.laserGenerator;
    $('stage-setting-cube').checked = settings.cube;
    $('stage-setting-heart-fruit').checked = settings.heartFruitDisabled;
    $('stage-setting-images').checked = settings.imageReplacement;
    $('stage-setting-fixed-background').checked = settings.fixedBackground;
    $('stage-setting-background').value = settings.backgroundColor;
    setText('stage-settings-current', `${stage.id}：${stage.name}`);
  }

  $('chapter-tabs').addEventListener('click',event=>{const tab=event.target.closest('[data-chapter]');if(tab)selectChapter(tab.dataset.chapter,true);});
  $('chapter-tabs').addEventListener('keydown',event=>{const tabs=[...$('chapter-tabs').querySelectorAll('[data-chapter]:not(:disabled)')],i=tabs.indexOf(event.target);if(i<0)return;let n=i;if(event.key==='ArrowRight')n=(i+1)%tabs.length;else if(event.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(event.key==='Home')n=0;else if(event.key==='End')n=tabs.length-1;else return;event.preventDefault();selectChapter(tabs[n].dataset.chapter,true);});
  const stageList = $('stage-list');
  if (stageList) {
    stageList.addEventListener('click', event => {
      const card = event.target.closest('[data-stage]');
      if (!card) return;
      rerenderKeepingFocus(stageList, () => { selectedStageId = card.dataset.stage; renderStageSelect(); });
    });
  }
  $('stage-detail').addEventListener('click',event=>{
    const button=event.target.closest('.stage-recommendation-toggle');
    if(!button)return;
    const panel=$('stage-recommendation-panel');
    const expanded=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(expanded));
    panel.hidden=!expanded;
  });
  if ($('stage-start')) $('stage-start').addEventListener('click', () => { unlockAudio(); startBattle(selectedStageId); });
  if ($('stage-settings-open')) $('stage-settings-open').addEventListener('click', () => {
    setText('stage-settings-status', '');
    $('stage-settings-dialog').showModal();
  });
  if ($('stage-settings-close')) $('stage-settings-close').addEventListener('click', () => $('stage-settings-dialog').close());
  if ($('stage-setting-invincible')) $('stage-setting-invincible').addEventListener('change', event => {
    const saved = setStageSetting('invincible', event.target.checked);
    if (!saved) event.target.checked = getStageSettings().invincible;
    setText('stage-settings-status', saved ? '' : '設定を保存できませんでした。ブラウザーの保存領域を確認してください。');
  });
  if ($('stage-setting-power')) $('stage-setting-power').addEventListener('change', event => {
    const saved = setStageSetting('powerBonus', event.target.checked);
    if (!saved) event.target.checked = getStageSettings().powerBonus;
    setText('stage-settings-status', saved ? '' : '設定を保存できませんでした。ブラウザーの保存領域を確認してください。');
  });
  for (const [id, key] of [
    ['stage-setting-laser-generator', 'laserGenerator'],
    ['stage-setting-cube', 'cube'],
    ['stage-setting-heart-fruit', 'heartFruitDisabled'],
    ['stage-setting-images', 'imageReplacement'],
    ['stage-setting-fixed-background', 'fixedBackground'],
  ]) {
    const checkbox = $(id);
    if (checkbox) checkbox.addEventListener('change', event => {
      const saved = setStageSetting(key, event.target.checked);
      if (!saved) event.target.checked = getStageSettings()[key];
      setText('stage-settings-status', saved ? '' : '設定を保存できませんでした。ブラウザーの保存領域を確認してください。');
    });
  }
  $('stage-setting-background').addEventListener('change',event=>{
    const saved=setStageSetting('backgroundColor',event.target.value);
    if(!saved)event.target.value=getStageSettings().backgroundColor;
    setText('stage-settings-status',saved?'':'設定を保存できませんでした。ブラウザーの保存領域を確認してください。');
  });
  if ($('stage-score-reset')) $('stage-score-reset').addEventListener('click', () => {
    const stage = STAGE_BY_ID[selectedStageId];
    if (resetBestScore(stage.id)) {
      renderStageSelect();
      setText('stage-settings-status', `${stage.id}のベストスコアをリセットしました。`);
    } else {
      setText('stage-settings-status', 'スコアをリセットできませんでした。ブラウザーの保存領域を確認してください。');
    }
  });
  if ($('stage-formation')) $('stage-formation').addEventListener('click', () => { formationReturn = 'stage'; showScreen('formation'); });
  if ($('stage-back')) $('stage-back').addEventListener('click', () => showScreen('category'));
  if ($('title-start')) $('title-start').addEventListener('click', () => { unlockAudio(); showScreen('category'); });
  if ($('title-formation')) $('title-formation').addEventListener('click', () => { formationReturn = 'title'; showScreen('formation'); });

  $('category-back').addEventListener('click',()=>showScreen('title'));
  function renderCategorySelect(){
    document.querySelectorAll('[data-category]').forEach(button=>{
      const category=button.dataset.category,unlocked=isCategoryUnlocked(category);
      button.disabled=!unlocked;
      button.querySelector('em').textContent=unlocked?'ステージを選ぶ →':category==='special'?'🔒 第9章解放で利用可能':'🔒 第6章解放で利用可能';
    });
  }
  document.querySelectorAll('[data-category]').forEach(button=>button.addEventListener('click',()=>{
    const category=button.dataset.category;if(!isCategoryUnlocked(category))return;
    if((STAGE_BY_ID[selectedStageId]?.category||'normal')!==category)selectedStageId=STAGES.find(s=>(s.category||'normal')===category).id;
    showScreen('stage');
  }));
