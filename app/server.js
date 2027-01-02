/* STEAM Playground 📲 offline app — the "server" that runs ON THE DEVICE (a Web Worker).
   Built by Test Harness/offline/build.js: the real Code.gs (+ the other .gs files) is pasted below
   into STEAM_GS.make(...), and runs here against an on-device "Sheet" (tabs kept in IndexedDB).
   Every google.script.run call from a page arrives here as a message, runs the real server
   function, and answers like Apps Script would. Writes go into a waiting list that is synced to
   the real Google Sheet when online (OfflineSync.gs on Apps Script replays them).
   Same idea as the harness gasmock.js. Never edit the built copy — edit this source + rebuild. */
'use strict';
importScripts('version.js');
self.STEAM_GS = { ver: self.STEAM_VER, make: function (SpreadsheetApp, HtmlService, ContentService, ScriptApp, CacheService, LockService, PropertiesService, UrlFetchApp, DriveApp, MimeType, Logger, Session, Utilities, console, Date, __hex) {
var DEPLOY_REV_ = self.STEAM_REV || undefined;   /* 🎈 gr-32: the Island Post (rev + news) rides in version.js, set by publish-site via SP_REV_JSON */
/* ===== Code.gs ===== */
// Code.gs
/**
 * STEAM Playground — Data Center + Router
 * Bind this script to: Games Data Center
 * the family Sheet (its ID is in Script Properties → SHEET_ID)
 *
 * SETUP: run setupDataCenter() once from the Apps Script editor
 * (select it in the function dropdown, click Run, approve permissions).
 * It's safe to run again later — it won't duplicate rows.
 */

// 🔒 off-8: the Sheet ID is kept in Script Properties, never in the code
// (Apps Script → ⚙️ Project Settings → Script properties → SHEET_ID = the long ID from the Sheet's address).
const SHEET_ID = 'on-this-device';

// Opening the spreadsheet is the slowest step of every server call, so it
// happens at most ONCE per request (each google.script.run call is its own
// fresh execution, so this memo never goes stale between calls).
let SS_MEMO_ = null;
function ss_() {
  if (!SS_MEMO_) {
    if (!SHEET_ID) throw new Error('🔧 Setup needed: add the Script property SHEET_ID (Apps Script → ⚙️ Project Settings → Script properties).');
    SS_MEMO_ = SpreadsheetApp.openById(SHEET_ID);
  }
  return SS_MEMO_;
}

// Pulls a shared HTML file (UiKit.html) into a page. Used from each page's
// head with a raw print scriptlet calling include('UiKit').
// 🚪 AS-1 one door: include('AvatarKit') also brings the files listed here (same order), so no page has to change when the avatar family grows.
// Keep each list on ONE line — the test harness (gasmock.js) and the 📲 offline builder (build.js) read these two lines from this file.
const INCLUDE_ALSO_ = {ThreeKit: ['ThreeSurf', 'ThreeSolid', 'ThreeLoad', 'ThreeNight'], Pokadif3D: ['ThreeSurf', 'ThreeKit', 'ThreeProps', 'ThreeProps_gf', 'ThreeProps_db', 'ThreeProps_ds', 'ThreeProps_lv', 'ThreeProps_mz', 'ThreeProps_sb', 'ThreeProps_bx', 'ThreeProps_rf', 'ThreeProps_yd'], GlobearthKid: ['ThreeKit', 'ThreeChibi', 'ThreeChibiHair', 'ThreeChibiIdle', 'ThreeChibiCloth', 'ThreeChibiShoulder', 'ThreeChibiShapes', 'ThreeChibiPony', 'ThreeChibiFace', 'ThreeChibiBodies', 'ThreeGear', 'ThreeGear_hold', 'ThreeGear_hold2', 'ThreeGear_extras', 'ThreeGear_back', 'ThreeGear_back2'], Room3D: ['ThreeKit', 'ThreeChibi', 'ThreeChibiHair', 'ThreeChibiIdle', 'ThreeChibiCloth', 'ThreeChibiShoulder', 'ThreeChibiShapes', 'ThreeChibiPony', 'ThreeChibiFace', 'ThreeChibiBodies', 'ThreeGear', 'ThreeGear_ride', 'ThreeGear_hold', 'ThreeGear_hold2', 'ThreeGear_extras', 'ThreeGear_back', 'ThreeGear_back2', 'ThreeGear_ride2', 'ThreeGear_ride3', 'ThreeGear_ride4'], ThreeGear: ['ThreeGear_ride', 'ThreeGear_hold', 'ThreeGear_hold2', 'ThreeGear_extras', 'ThreeGear_back', 'ThreeGear_back2', 'ThreeGear_ride2', 'ThreeGear_ride3', 'ThreeGear_ride4'], ImaWordParts: ['LinkRace'], MinuteRaceParts: ['LinkRace'], NurterraceParts: ['NurterraceArt_garden', 'NurterraceArt_garden_things', 'NurterraceArt_cat_tall', 'NurterraceArt_chipmunk_tall', 'NurterraceArt_otter_tall', 'NurterraceArt_penguin_tall', 'NurterraceArt_owl_tall', 'NurterraceArt_book', 'NurterraceArt_dye_cat_adult_a', 'NurterraceArt_dye_cat_adult_b', 'NurterraceArt_dye_cat_baby', 'NurterraceArt_dye_cat_teen_a', 'NurterraceArt_dye_cat_teen_b', 'NurterraceArt_dye_cat_young_a', 'NurterraceArt_dye_cat_young_b', 'NurterraceArt_dye_chipmunk_adult_a', 'NurterraceArt_dye_chipmunk_adult_b', 'NurterraceArt_dye_chipmunk_baby', 'NurterraceArt_dye_chipmunk_teen_a', 'NurterraceArt_dye_chipmunk_teen_b', 'NurterraceArt_dye_chipmunk_young_a', 'NurterraceArt_dye_chipmunk_young_b', 'NurterraceArt_dye_otter_adult_a', 'NurterraceArt_dye_otter_adult_b', 'NurterraceArt_dye_otter_baby', 'NurterraceArt_dye_otter_teen_a', 'NurterraceArt_dye_otter_teen_b', 'NurterraceArt_dye_otter_young_a', 'NurterraceArt_dye_otter_young_b', 'NurterraceArt_dye_owl_adult_a', 'NurterraceArt_dye_owl_adult_b', 'NurterraceArt_dye_owl_baby', 'NurterraceArt_dye_owl_teen_a', 'NurterraceArt_dye_owl_teen_b', 'NurterraceArt_dye_owl_young_a', 'NurterraceArt_dye_owl_young_b', 'NurterraceArt_dye_penguin_adult_a', 'NurterraceArt_dye_penguin_adult_b', 'NurterraceArt_dye_penguin_baby', 'NurterraceArt_dye_penguin_teen_a', 'NurterraceArt_dye_penguin_teen_b', 'NurterraceArt_dye_penguin_young_a', 'NurterraceArt_dye_penguin_young_b', 'NurterraceArt_wear', 'NurterraceArt_wear_2', 'NurterraceArt_cat_baby', 'NurterraceArt_keeper', 'NurterraceArt_face', 'NurterraceArt_lash', 'NurterraceArt_care', 'NurterraceArt_food', 'NurterraceArt_food_2', 'NurterraceArt_sleep', 'NurterraceArt_bugs', 'NurterraceArt_cat_grown', 'NurterraceArt_cat_young_a', 'NurterraceArt_cat_young_b', 'NurterraceArt_cat_teen_a', 'NurterraceArt_cat_teen_b', 'NurterraceArt_cat_teen_b_2', 'NurterraceArt_cat_adult_a', 'NurterraceArt_cat_adult_a_2', 'NurterraceArt_cat_adult_b', 'NurterraceArt_cat_adult_b_tail', 'NurterraceArt_cat_adult_b_tail_2', 'NurterraceArt_egg', 'NurterraceArt_egg_land', 'NurterraceArt_egg_mystery', 'NurterraceArt_bird', 'NurterraceArt_chipmunk_adult_a', 'NurterraceArt_chipmunk_adult_a_more', 'NurterraceArt_chipmunk_adult_b', 'NurterraceArt_chipmunk_adult_b_more', 'NurterraceArt_chipmunk_baby', 'NurterraceArt_chipmunk_bed', 'NurterraceArt_chipmunk_care', 'NurterraceArt_chipmunk_face_baby', 'NurterraceArt_chipmunk_face_grown', 'NurterraceArt_chipmunk_food', 'NurterraceArt_chipmunk_garden', 'NurterraceArt_chipmunk_teen_a', 'NurterraceArt_chipmunk_teen_b', 'NurterraceArt_chipmunk_young_a', 'NurterraceArt_chipmunk_young_b', 'NurterraceArt_egg_mountain', 'NurterraceArt_egg_ocean', 'NurterraceArt_egg_river', 'NurterraceArt_egg_sky', 'NurterraceArt_otter_adult_a', 'NurterraceArt_otter_adult_a_more', 'NurterraceArt_otter_adult_b', 'NurterraceArt_otter_adult_b_more', 'NurterraceArt_otter_baby', 'NurterraceArt_otter_bed', 'NurterraceArt_otter_care', 'NurterraceArt_otter_care_2', 'NurterraceArt_otter_face_baby', 'NurterraceArt_otter_face_brown', 'NurterraceArt_otter_food', 'NurterraceArt_otter_garden', 'NurterraceArt_otter_teen_a', 'NurterraceArt_otter_teen_b', 'NurterraceArt_otter_young_a', 'NurterraceArt_otter_young_b', 'NurterraceArt_owl_adult_a', 'NurterraceArt_owl_adult_a_more', 'NurterraceArt_owl_adult_a_wings', 'NurterraceArt_owl_adult_b', 'NurterraceArt_owl_adult_b_2', 'NurterraceArt_owl_adult_b_more', 'NurterraceArt_owl_adult_b_wings', 'NurterraceArt_owl_baby', 'NurterraceArt_owl_bed', 'NurterraceArt_owl_care', 'NurterraceArt_owl_face_b', 'NurterraceArt_owl_face_baby', 'NurterraceArt_owl_face_baby_2', 'NurterraceArt_owl_face_grown', 'NurterraceArt_owl_garden', 'NurterraceArt_owl_teen_a', 'NurterraceArt_owl_teen_a_wings', 'NurterraceArt_owl_teen_b', 'NurterraceArt_owl_teen_b_wings', 'NurterraceArt_owl_young_a', 'NurterraceArt_owl_young_b', 'NurterraceArt_owl_young_b_wings', 'NurterraceArt_penguin_adult_a', 'NurterraceArt_penguin_adult_a_more', 'NurterraceArt_penguin_adult_b', 'NurterraceArt_penguin_adult_b_2', 'NurterraceArt_penguin_adult_b_more', 'NurterraceArt_penguin_baby', 'NurterraceArt_penguin_bed', 'NurterraceArt_penguin_care', 'NurterraceArt_penguin_face_baby', 'NurterraceArt_penguin_face_grown', 'NurterraceArt_penguin_garden', 'NurterraceArt_penguin_teen_a', 'NurterraceArt_penguin_teen_a_2', 'NurterraceArt_penguin_teen_b', 'NurterraceArt_penguin_young_a', 'NurterraceArt_penguin_young_b'], NumbrewParts: ['NumbrewArt_menu', 'NumbrewArt_tall', 'NumbrewArt_cafe', 'NumbrewArt_scene', 'NumbrewArt_mural', 'NumbrewArt_drinks', 'NumbrewArt_more', 'NumbrewArt_cast', 'NumbrewArt_hall', 'NumbrewArt_door', 'Numbrew_link'], ThreeChibi: ['ThreeChibiHair', 'ThreeChibiIdle', 'ThreeChibiCloth', 'ThreeChibiShoulder', 'ThreeChibiShapes', 'ThreeChibiPony', 'ThreeChibiFace'], TyponsterKeys: ['TyponsterText_en', 'TyponsterText_th', 'TyponsterDesk'], WordBoardFull: ['WordEnable'], SortopusItems: ['SortopusItems_sea', 'SortopusItems_laundry', 'SortopusItems_market', 'SortopusItems_daily', 'SortopusItems_toys', 'SortopusItems_home', 'SortopusItems_space'], DashboreeParts: ['DashboreeTiles', 'DashboreeRain', 'DashboreeDodge', 'DashboreeLava', 'DashboreeDash', 'DashboreeCups', 'DashboreeGravity', 'DashboreeTarget', 'DashboreeStairs', 'DashboreeMaze', 'DashboreeRoad', 'DashboreeTrack', 'DashboreeSpot', 'DashboreeBeat', 'DashboreeTower', 'Dashboree_sync', 'Dashboree_link'], BooksParts: ['BooksCorner', 'Book_st1', 'BallSkins', 'AvatarKit', 'AvatarKitExtras', 'AvatarActing'], WelcomeShow: ['WelcomeScene', 'IsoKit', 'IsoProps', 'IsoLook_cherry', 'IsoLook_snow', 'IsoLook_jungle', 'IsoLook_lava', 'IsoLook_desert'], UiKit: ['UiKitTouch', 'UiKitKeys', 'UiKitNet', 'UiKitPlay', 'UiKitMusic', 'SfxKit', 'SongKit', 'FamilyHere', 'HouseBadge', 'PinDoor', 'FamilyChat'], AvateerWorld: ['AvateerIsle1', 'AvateerIsle1_landing', 'AvateerIsle1_mango', 'AvateerIsle1_camps', 'AvateerIsle1_temple', 'AvateerIsle1_shrine', 'AvateerIsle1_lotus', 'AvateerStory_il1', 'AvateerWaterFX', 'AvateerView3D', 'AvateerIsle1_temple3d', 'AvateerKitchen3D', 'AvateerWheel3D', 'AvateerVillage3D_il1', 'AvateerDitch3D', 'AvateerPole3D', 'AvateerGarden3D_il1', 'AvateerMarket3D_il1', 'AvateerHoneyTree3D_il1', 'AvateerCave3D', 'AvateerTunnel3D_il1', 'AvateerIsle2', 'AvateerIsle2_world3d', 'AvateerTerrace3D', 'AvateerIsle2_farm3d', 'AvateerIsle2_craft3d', 'AvateerIsle2_water3d', 'AvateerIsle2_friends3d', 'AvateerIsle2_hanami3d', 'AvateerIsle2_boat3d', 'AvateerTeaHouse3D_il2', 'AvateerRiceSteps3D_il2', 'AvateerTown3D_il2', 'AvateerIsle3', 'AvateerIsle3_world3d', 'AvateerIsle3_sand3d', 'AvateerIsle3_river3d', 'AvateerIsle3_craft3d', 'AvateerIsle3_water3d', 'AvateerIsle3_land3d', 'AvateerIsle3_feast3d', 'AvateerHarbor3D_il3', 'AvateerGarden3D_il3', 'AvateerMarket3D_il3', 'AvateerIsle4', 'AvateerIsle4_folk3d', 'AvateerIsle4_world3d', 'AvateerIsle4_lid3d', 'AvateerGlass3D_il4', 'AvateerIsle4_lost3d', 'AvateerShop3D_il4', 'AvateerIsle4_fish3d', 'AvateerPier3D_il4', 'AvateerFarm3D', 'AvateerLand3D'], AvatarKit: ['AvatarActing', 'AvatarMotion', 'MotionFX2', 'MotionTurn', 'MotionWalk', 'MotionFace', 'MotionWear', 'MotionCarry', 'MotionGround', 'MotionJoints', 'MotionTop', 'MotionPillar', 'MotionPrime', 'MotionPrime_thai', 'MotionFuse', 'MotionFuse2', 'MotionBossFX', 'MotionFireball', 'MotionActs', 'MotionShed', 'MotionSwap', 'MotionFeel', 'MotionSound', 'MotionMore', 'MotionTrait', 'MotionTrait2', 'MotionMagic', 'AvatarActs', 'AvatarWeapons', 'AvatarKitRealm', 'AvatarKitSpell', 'AvatarKitThings', 'AvatarKitDetective', 'AvatarKitInventor', 'AvatarKitExtras'], MotionTop: ['MotionPillar'], CreatureKit: ['CreatureSea', 'CreatureSky', 'CreatureElephant', 'MotionCreature', 'MotionJoints', 'MotionFireball', 'MotionShed', 'MotionSwap', 'MotionFeel', 'MotionSound', 'MotionMore', 'CreatureCast'], GameFrame: ['EventKit', 'EventUi', 'EventCup', 'EventFrame', 'GameCovers', 'Cover_maze', 'Cover_chess', 'Cover_memory', 'Cover_hopper', 'Cover_robot_adventure', 'Cover_stacking_sim', 'Cover_pinball', 'Cover_turbo', 'Cover_alignext', 'Cover_block_drop', 'Cover_checkers', 'Cover_double_up', 'Cover_pop_blocks', 'Cover_sweet_swap', 'Cover_eyes_brain', 'Cover_geoscout', 'Cover_georead', 'Cover_beat_corner', 'Cover_polyplot', 'Cover_wisdeck', 'Cover_sla_brall', 'Cover_soul_bopper', 'Cover_snakeast', 'Cover_brawl_buddies', 'Cover_minigames', 'Cover_number_board', 'Cover_word_board', 'Cover_number_grid', 'Cover_numbrew', 'Cover_math_quest', 'Cover_sciencetory', 'Cover_avatarealm', 'Cover_starter', 'Cover_blasoff', 'CardArt', 'GameLogos', 'Motto', 'BestGuide', 'CoverLive', 'Cover_pyraspike', 'Cover_avateer', 'Cover_gopalm', 'Cover_closecret', 'Cover_spellspin', 'Cover_imaword', 'Cover_crackaword', 'Cover_paintpult', 'Cover_boxstery', 'Cover_dashboree', 'Cover_flingdom', 'Cover_nogshot', 'Cover_taglight', 'Cover_sortopus', 'Cover_typonster', 'Cover_gridrone', 'Cover_creatursue', 'Cover_glowkeep', 'Cover_globearth', 'Cover_pultrick', 'Cover_stellore', 'Cover_nurterrace', 'Cover_artifactory'], IsoProps: ['IsoPropsBloom', 'IsoLook_jungle', 'IsoLook_cherry', 'IsoLook_desert', 'IsoLook_snow', 'IsoLook_farm', 'IsoLook_grow', 'IsoLook_lava', 'IsoLook_coral', 'IsoLook_moon', 'IsoLook_castle', 'IsoLook_realm', 'IsoLook_raptor', 'IsoLook_bolt', 'IsoLook_wild', 'IsoLook_kitchen', 'IsoLook_horde', 'IsoLook_monster', 'IsoLook_myth', 'IsoLook_reef', 'IsoLook_cloud', 'IsoLook_wizard', 'IsoLook_gear', 'IsoLook_detective', 'IsoLook_toybox', 'IsoLook_dust', 'IsoLook_trail', 'IsoLook_touch', 'IsoLook_isle1', 'IsoLook_isle1b', 'IsoLook_isle1c', 'IsoLook_isle1d', 'IsoLook_isle1e', 'IsoLook_isle1f', 'IsoLook_isle2', 'IsoLook_wonder', 'IsoLook_wonder2', 'IsoLook_wonder3'], SciLab: ['SciLab_cosmic', 'SciLab_thermo', 'SciLab_electro', 'SciLab_optics', 'SciLab_acoustics', 'SciLab_geo', 'SciLab_bio', 'SciLab_chem', 'SciLab_quantum', 'SciLab_particle'], MathQuestParts: ['LinkRace', 'MathQuest_words', 'MathQuest_tests', 'MathQuest_puzzles'], PolyplotParts: ['Polyplot_link'], PultrickParts: ['Pultrick_link', 'Pultrick_craft', 'Pultrick_team'], WisDeckParts: ['WisDeck_link', 'WisDeck_tour', 'SignalKit', 'WisDeck_curve', 'WisDeck_curveplay', 'WisDeck_curvemap', 'WisDeck_curvewild', 'WisDeck_curvebins', 'WisDeck_curvecode', 'WisDeck_curvetemp', 'WisDeck_curvecirc', 'WisDeck_curveeq', 'WisDeck_curvegram', 'WisDeck_curvegeom', 'WisDeck_curvekeys', 'WisDeck_curveaim', 'WisDeck_globe', 'WisDeck_country', 'WisDeck_why'], BrawlBuddiesParts: ['BrawlBuddies_adv', 'BrawlBuddies_sets', 'BrawlBuddies_link', 'LinkPads', 'LinkScreens', 'BrawlBuddies_screens'], PokadifParts: ['Pokadif_cases', 'Pokadif_race', 'Pokadif_fx', 'Pokadif_iso', 'Pokadif_guests', 'Pokadif_book', 'CreatureKit', 'LootKit', 'GameLogos', 'IsoKit', 'IsoProps', 'IsoLook_jungle', 'IsoLook_cherry', 'IsoLook_desert', 'IsoLook_snow', 'IsoLook_farm', 'IsoLook_grow', 'IsoLook_lava', 'IsoLook_coral', 'IsoLook_moon', 'IsoLook_castle', 'IsoLook_realm', 'IsoLook_raptor', 'IsoLook_bolt', 'IsoLook_wild', 'IsoLook_kitchen', 'IsoLook_horde', 'IsoLook_monster', 'IsoLook_myth', 'IsoLook_reef', 'IsoLook_cloud', 'IsoLook_wizard', 'IsoLook_gear', 'IsoLook_detective', 'IsoLook_toybox', 'IsoLook_dust'], SlaBrallParts: ['SlaBrall_cup', 'SlaBrall_play'], SoulBopperParts: ['SoulBopper_link', 'LinkPads', 'LinkScreens', 'SoulBopper_screens'], SnakizeParts: ['Snakize_link', 'LinkPads', 'LinkScreens', 'Snakize_screens'], TurboParts: ['Turbo_link', 'LinkPads', 'LinkScreens', 'Turbo_screens'], PyraDiveParts: ['PyraDive_cups', 'PyraDive_play', 'PyraDiveMotion', 'LinkKit', 'LinkPads', 'PyraDive_link', 'LinkScreens', 'PyraDive_screens'], BlasOffFrame: ['BlasOffMotion'], BlasOffParts: ['BlasOff_cups', 'BlasOff_play', 'BlasOff_tale', 'LinkKit', 'LinkPads', 'BlasOff_link', 'LinkScreens', 'BlasOff_screens'], TDStoriesParts: ['TDBook_dragon', 'TDBook_farmer', 'TDBook_farmer2', 'TDBook_coral', 'TDBook_coral2', 'TDBook_night', 'TDBook_night2', 'TDPaperCook', 'TDPages_dragon', 'TDPages_farmer', 'TDPages_coral', 'TDPages_night', 'TDPages_night2', 'TDPlaces_dragon', 'TDPlaces_farmer', 'TDPlaces_coral', 'TDPlaces_night', 'TDPlaces_night2'], ClosecretParts: ['Closecret_words', 'Closecret_more', 'Closecret_ranks1', 'Closecret_ranks2', 'Closecret_ranks3', 'Closecret_ranks4', 'Closecret_far1', 'Closecret_far2', 'Closecret_far3', 'Closecret_maps', 'WordSwap', 'Closecret_swap', 'Closecret_swapwords', 'Closecret_swap1', 'Closecret_swap2', 'Closecret_swap3', 'Closecret_swap4', 'Closecret_swap5'], CrackawordParts: ['Crackaword_chase', 'Crackaword_more', 'Crackaword_daily', 'Crackaword_w3', 'Crackaword_w4', 'Crackaword_w5', 'Crackaword_w6', 'Crackaword_w7', 'WordSwap', 'Crackaword_link'], SpellspinParts: ['LinkRace', 'IsoKit', 'IsoProps', 'IsoPropsBloom', 'IsoLook_farm', 'IsoLook_jungle', 'IsoLook_cherry', 'IsoLook_desert', 'IsoLook_snow', 'IsoLook_coral'], GOpalmParts: ['GOpalm_tricks', 'GOpalm_link'], NogshotParts: ['Nogshot_link', 'NogshotTV', 'Nogshot_live', 'Nogshot_cup'], TaglightParts: ['Taglight_sync', 'Taglight_link'], PaintpultParts: ['Paintpult_book', 'Paintpult_chase', 'Paintpult_link'], GridroneParts: ['GridroneTrail', 'GridronePlaces', 'GridroneEarth', 'GridroneGarden', 'GridronePost', 'GridroneRescue', 'GridroneStamps', 'GridroneIcons', 'GridroneTricks', 'GridronePages', 'GridroneVoyage'], ThreeProps: ['ThreeProps_fm', 'ThreeProps_db', 'ThreeProps_pp', 'ThreeProps_fl', 'ThreeProps_gf', 'ThreeProps_sp', 'ThreeProps_gk', 'ThreeProps_cr', 'ThreeProps_cf', 'ThreeProps_ck', 'ThreeProps_rf', 'ThreeProps_ds', 'ThreeProps_lv', 'ThreeProps_sl', 'ThreeProps_cs', 'ThreeProps_yd', 'ThreeProps_mz', 'ThreeProps_sb', 'ThreeProps_bx', 'ThreeProps_ar', 'ThreeProps_gc', 'ThreeProps_as', 'ThreeProps_co', 'ThreeProps_tf', 'ThreeProps_pd', 'ThreeProps_bo', 'ThreeProps_oc', 'ThreeProps_ps', 'ThreeProps_dz', 'ThreeProps_wn', 'ThreeProps_vo', 'ThreeProps_tk', 'ThreeProps_td', 'ThreeProps_ta', 'ThreeProps_tu', 'ThreeProps_ts', 'ThreeProps_tl', 'ThreeProps_an']};   /* 📦 ip-4a: IsoProps = the engine + one IsoLook_<name> file per look · 🌸 ip-18: + IsoPropsBloom (born split: bloom order · Props.appear · Props.wake, eager right after the engine) (pages still write only include('IsoProps'); online the INCLUDE_LAZY_ ones load on demand with Props.need) */   // 🧱 b1b: one line brings the 🎬 cover frame + cover art + flip-books · 24j-a: + 🏷️ GameLogos (cover logo slot) · 🗡️ av-r0b: + AvatarWeapons (the Weapons family of the Batstick designer)   // 📏 s2a: SciLab = 🔬 Sciencetory's lab loader + one SciLab_<lab> file per lab moved out of Sciencetory.html   // 📏 s4a: <Game>Parts = the GameParts loader + the game's part files (File Split plan §S4)   // 🌟 b6b: + Motto (the 11 Steps of Creation — cover footer tips + 🏁 result stamp + 🪜 ladder sheet)
const INCLUDE_LAZY_ = {Pokadif3D: {to: 'PK3D', css: true, of: {ThreeKit: 'ThreeKit', ThreeProps: 'ThreeProps', ThreeProps_gf: 'ThreeProps_gf', ThreeProps_db: 'ThreeProps_db', ThreeProps_ds: 'ThreeProps_ds', ThreeProps_lv: 'ThreeProps_lv', ThreeProps_mz: 'ThreeProps_mz', ThreeProps_sb: 'ThreeProps_sb', ThreeProps_bx: 'ThreeProps_bx', ThreeProps_rf: 'ThreeProps_rf', ThreeProps_yd: 'ThreeProps_yd'}}, ThreeSurf: {to: 'ThreeSurf', data: true, of: {SurfPic_c: 'c', SurfPic_ga: 'ga', SurfPic_gb: 'gb'}}, GlobearthKid: {to: 'GlobearthKid', css: true, of: {ThreeKit: 'ThreeKit', ThreeChibi: 'ThreeChibi', ThreeChibiHair: 'ThreeChibiHair', ThreeChibiIdle: 'ThreeChibiIdle', ThreeChibiCloth: 'ThreeChibiCloth', ThreeChibiShoulder: 'ThreeChibiShoulder', ThreeChibiShapes: 'ThreeChibiShapes', ThreeChibiPony: 'ThreeChibiPony', ThreeChibiFace: 'ThreeChibiFace', ThreeChibiBodies: 'ThreeChibiBodies', ThreeGear: 'ThreeGear', ThreeGear_hold: 'ThreeGear_hold', ThreeGear_hold2: 'ThreeGear_hold2', ThreeGear_extras: 'ThreeGear_extras', ThreeGear_back: 'ThreeGear_back', ThreeGear_back2: 'ThreeGear_back2'}}, Room3D: {to: 'Room3D', css: true, of: {ThreeKit: 'ThreeKit', ThreeChibi: 'ThreeChibi', ThreeChibiHair: 'ThreeChibiHair', ThreeChibiIdle: 'ThreeChibiIdle', ThreeChibiCloth: 'ThreeChibiCloth', ThreeChibiShoulder: 'ThreeChibiShoulder', ThreeChibiShapes: 'ThreeChibiShapes', ThreeChibiPony: 'ThreeChibiPony', ThreeChibiFace: 'ThreeChibiFace', ThreeChibiBodies: 'ThreeChibiBodies', ThreeGear: 'ThreeGear', ThreeGear_ride: 'ThreeGear_ride', ThreeGear_hold: 'ThreeGear_hold', ThreeGear_hold2: 'ThreeGear_hold2', ThreeGear_extras: 'ThreeGear_extras', ThreeGear_back: 'ThreeGear_back', ThreeGear_back2: 'ThreeGear_back2', ThreeGear_ride2: 'ThreeGear_ride2', ThreeGear_ride3: 'ThreeGear_ride3', ThreeGear_ride4: 'ThreeGear_ride4'}}, ImaWordParts: {to: 'GameParts', of: {LinkRace: 'LinkRace'}}, MinuteRaceParts: {to: 'GameParts', of: {LinkRace: 'LinkRace'}}, NurterraceParts: {to: 'GameParts', of: {NurterraceArt_garden: 'NurterraceArt_garden', NurterraceArt_garden_things: 'NurterraceArt_garden_things', NurterraceArt_cat_tall: 'NurterraceArt_cat_tall', NurterraceArt_chipmunk_tall: 'NurterraceArt_chipmunk_tall', NurterraceArt_otter_tall: 'NurterraceArt_otter_tall', NurterraceArt_penguin_tall: 'NurterraceArt_penguin_tall', NurterraceArt_owl_tall: 'NurterraceArt_owl_tall', NurterraceArt_book: 'NurterraceArt_book', NurterraceArt_dye_cat_adult_a: 'NurterraceArt_dye_cat_adult_a', NurterraceArt_dye_cat_adult_b: 'NurterraceArt_dye_cat_adult_b', NurterraceArt_dye_cat_baby: 'NurterraceArt_dye_cat_baby', NurterraceArt_dye_cat_teen_a: 'NurterraceArt_dye_cat_teen_a', NurterraceArt_dye_cat_teen_b: 'NurterraceArt_dye_cat_teen_b', NurterraceArt_dye_cat_young_a: 'NurterraceArt_dye_cat_young_a', NurterraceArt_dye_cat_young_b: 'NurterraceArt_dye_cat_young_b', NurterraceArt_dye_chipmunk_adult_a: 'NurterraceArt_dye_chipmunk_adult_a', NurterraceArt_dye_chipmunk_adult_b: 'NurterraceArt_dye_chipmunk_adult_b', NurterraceArt_dye_chipmunk_baby: 'NurterraceArt_dye_chipmunk_baby', NurterraceArt_dye_chipmunk_teen_a: 'NurterraceArt_dye_chipmunk_teen_a', NurterraceArt_dye_chipmunk_teen_b: 'NurterraceArt_dye_chipmunk_teen_b', NurterraceArt_dye_chipmunk_young_a: 'NurterraceArt_dye_chipmunk_young_a', NurterraceArt_dye_chipmunk_young_b: 'NurterraceArt_dye_chipmunk_young_b', NurterraceArt_dye_otter_adult_a: 'NurterraceArt_dye_otter_adult_a', NurterraceArt_dye_otter_adult_b: 'NurterraceArt_dye_otter_adult_b', NurterraceArt_dye_otter_baby: 'NurterraceArt_dye_otter_baby', NurterraceArt_dye_otter_teen_a: 'NurterraceArt_dye_otter_teen_a', NurterraceArt_dye_otter_teen_b: 'NurterraceArt_dye_otter_teen_b', NurterraceArt_dye_otter_young_a: 'NurterraceArt_dye_otter_young_a', NurterraceArt_dye_otter_young_b: 'NurterraceArt_dye_otter_young_b', NurterraceArt_dye_owl_adult_a: 'NurterraceArt_dye_owl_adult_a', NurterraceArt_dye_owl_adult_b: 'NurterraceArt_dye_owl_adult_b', NurterraceArt_dye_owl_baby: 'NurterraceArt_dye_owl_baby', NurterraceArt_dye_owl_teen_a: 'NurterraceArt_dye_owl_teen_a', NurterraceArt_dye_owl_teen_b: 'NurterraceArt_dye_owl_teen_b', NurterraceArt_dye_owl_young_a: 'NurterraceArt_dye_owl_young_a', NurterraceArt_dye_owl_young_b: 'NurterraceArt_dye_owl_young_b', NurterraceArt_dye_penguin_adult_a: 'NurterraceArt_dye_penguin_adult_a', NurterraceArt_dye_penguin_adult_b: 'NurterraceArt_dye_penguin_adult_b', NurterraceArt_dye_penguin_baby: 'NurterraceArt_dye_penguin_baby', NurterraceArt_dye_penguin_teen_a: 'NurterraceArt_dye_penguin_teen_a', NurterraceArt_dye_penguin_teen_b: 'NurterraceArt_dye_penguin_teen_b', NurterraceArt_dye_penguin_young_a: 'NurterraceArt_dye_penguin_young_a', NurterraceArt_dye_penguin_young_b: 'NurterraceArt_dye_penguin_young_b', NurterraceArt_wear: 'NurterraceArt_wear', NurterraceArt_wear_2: 'NurterraceArt_wear_2', NurterraceArt_cat_baby: 'NurterraceArt_cat_baby', NurterraceArt_keeper: 'NurterraceArt_keeper', NurterraceArt_face: 'NurterraceArt_face', NurterraceArt_lash: 'NurterraceArt_lash', NurterraceArt_care: 'NurterraceArt_care', NurterraceArt_food: 'NurterraceArt_food', NurterraceArt_food_2: 'NurterraceArt_food_2', NurterraceArt_sleep: 'NurterraceArt_sleep', NurterraceArt_bugs: 'NurterraceArt_bugs', NurterraceArt_cat_grown: 'NurterraceArt_cat_grown', NurterraceArt_cat_young_a: 'NurterraceArt_cat_young_a', NurterraceArt_cat_young_b: 'NurterraceArt_cat_young_b', NurterraceArt_cat_teen_a: 'NurterraceArt_cat_teen_a', NurterraceArt_cat_teen_b: 'NurterraceArt_cat_teen_b', NurterraceArt_cat_teen_b_2: 'NurterraceArt_cat_teen_b_2', NurterraceArt_cat_adult_a: 'NurterraceArt_cat_adult_a', NurterraceArt_cat_adult_a_2: 'NurterraceArt_cat_adult_a_2', NurterraceArt_cat_adult_b: 'NurterraceArt_cat_adult_b', NurterraceArt_cat_adult_b_tail: 'NurterraceArt_cat_adult_b_tail', NurterraceArt_cat_adult_b_tail_2: 'NurterraceArt_cat_adult_b_tail_2', NurterraceArt_egg: 'NurterraceArt_egg', NurterraceArt_egg_land: 'NurterraceArt_egg_land', NurterraceArt_egg_mystery: 'NurterraceArt_egg_mystery', NurterraceArt_bird: 'NurterraceArt_bird', NurterraceArt_chipmunk_adult_a: 'NurterraceArt_chipmunk_adult_a', NurterraceArt_chipmunk_adult_a_more: 'NurterraceArt_chipmunk_adult_a_more', NurterraceArt_chipmunk_adult_b: 'NurterraceArt_chipmunk_adult_b', NurterraceArt_chipmunk_adult_b_more: 'NurterraceArt_chipmunk_adult_b_more', NurterraceArt_chipmunk_baby: 'NurterraceArt_chipmunk_baby', NurterraceArt_chipmunk_bed: 'NurterraceArt_chipmunk_bed', NurterraceArt_chipmunk_care: 'NurterraceArt_chipmunk_care', NurterraceArt_chipmunk_face_baby: 'NurterraceArt_chipmunk_face_baby', NurterraceArt_chipmunk_face_grown: 'NurterraceArt_chipmunk_face_grown', NurterraceArt_chipmunk_food: 'NurterraceArt_chipmunk_food', NurterraceArt_chipmunk_garden: 'NurterraceArt_chipmunk_garden', NurterraceArt_chipmunk_teen_a: 'NurterraceArt_chipmunk_teen_a', NurterraceArt_chipmunk_teen_b: 'NurterraceArt_chipmunk_teen_b', NurterraceArt_chipmunk_young_a: 'NurterraceArt_chipmunk_young_a', NurterraceArt_chipmunk_young_b: 'NurterraceArt_chipmunk_young_b', NurterraceArt_egg_mountain: 'NurterraceArt_egg_mountain', NurterraceArt_egg_ocean: 'NurterraceArt_egg_ocean', NurterraceArt_egg_river: 'NurterraceArt_egg_river', NurterraceArt_egg_sky: 'NurterraceArt_egg_sky', NurterraceArt_otter_adult_a: 'NurterraceArt_otter_adult_a', NurterraceArt_otter_adult_a_more: 'NurterraceArt_otter_adult_a_more', NurterraceArt_otter_adult_b: 'NurterraceArt_otter_adult_b', NurterraceArt_otter_adult_b_more: 'NurterraceArt_otter_adult_b_more', NurterraceArt_otter_baby: 'NurterraceArt_otter_baby', NurterraceArt_otter_bed: 'NurterraceArt_otter_bed', NurterraceArt_otter_care: 'NurterraceArt_otter_care', NurterraceArt_otter_care_2: 'NurterraceArt_otter_care_2', NurterraceArt_otter_face_baby: 'NurterraceArt_otter_face_baby', NurterraceArt_otter_face_brown: 'NurterraceArt_otter_face_brown', NurterraceArt_otter_food: 'NurterraceArt_otter_food', NurterraceArt_otter_garden: 'NurterraceArt_otter_garden', NurterraceArt_otter_teen_a: 'NurterraceArt_otter_teen_a', NurterraceArt_otter_teen_b: 'NurterraceArt_otter_teen_b', NurterraceArt_otter_young_a: 'NurterraceArt_otter_young_a', NurterraceArt_otter_young_b: 'NurterraceArt_otter_young_b', NurterraceArt_owl_adult_a: 'NurterraceArt_owl_adult_a', NurterraceArt_owl_adult_a_more: 'NurterraceArt_owl_adult_a_more', NurterraceArt_owl_adult_a_wings: 'NurterraceArt_owl_adult_a_wings', NurterraceArt_owl_adult_b: 'NurterraceArt_owl_adult_b', NurterraceArt_owl_adult_b_2: 'NurterraceArt_owl_adult_b_2', NurterraceArt_owl_adult_b_more: 'NurterraceArt_owl_adult_b_more', NurterraceArt_owl_adult_b_wings: 'NurterraceArt_owl_adult_b_wings', NurterraceArt_owl_baby: 'NurterraceArt_owl_baby', NurterraceArt_owl_bed: 'NurterraceArt_owl_bed', NurterraceArt_owl_care: 'NurterraceArt_owl_care', NurterraceArt_owl_face_b: 'NurterraceArt_owl_face_b', NurterraceArt_owl_face_baby: 'NurterraceArt_owl_face_baby', NurterraceArt_owl_face_baby_2: 'NurterraceArt_owl_face_baby_2', NurterraceArt_owl_face_grown: 'NurterraceArt_owl_face_grown', NurterraceArt_owl_garden: 'NurterraceArt_owl_garden', NurterraceArt_owl_teen_a: 'NurterraceArt_owl_teen_a', NurterraceArt_owl_teen_a_wings: 'NurterraceArt_owl_teen_a_wings', NurterraceArt_owl_teen_b: 'NurterraceArt_owl_teen_b', NurterraceArt_owl_teen_b_wings: 'NurterraceArt_owl_teen_b_wings', NurterraceArt_owl_young_a: 'NurterraceArt_owl_young_a', NurterraceArt_owl_young_b: 'NurterraceArt_owl_young_b', NurterraceArt_owl_young_b_wings: 'NurterraceArt_owl_young_b_wings', NurterraceArt_penguin_adult_a: 'NurterraceArt_penguin_adult_a', NurterraceArt_penguin_adult_a_more: 'NurterraceArt_penguin_adult_a_more', NurterraceArt_penguin_adult_b: 'NurterraceArt_penguin_adult_b', NurterraceArt_penguin_adult_b_2: 'NurterraceArt_penguin_adult_b_2', NurterraceArt_penguin_adult_b_more: 'NurterraceArt_penguin_adult_b_more', NurterraceArt_penguin_baby: 'NurterraceArt_penguin_baby', NurterraceArt_penguin_bed: 'NurterraceArt_penguin_bed', NurterraceArt_penguin_care: 'NurterraceArt_penguin_care', NurterraceArt_penguin_face_baby: 'NurterraceArt_penguin_face_baby', NurterraceArt_penguin_face_grown: 'NurterraceArt_penguin_face_grown', NurterraceArt_penguin_garden: 'NurterraceArt_penguin_garden', NurterraceArt_penguin_teen_a: 'NurterraceArt_penguin_teen_a', NurterraceArt_penguin_teen_a_2: 'NurterraceArt_penguin_teen_a_2', NurterraceArt_penguin_teen_b: 'NurterraceArt_penguin_teen_b', NurterraceArt_penguin_young_a: 'NurterraceArt_penguin_young_a', NurterraceArt_penguin_young_b: 'NurterraceArt_penguin_young_b'}}, NumbrewParts: {to: 'GameParts', of: {NumbrewArt_menu: 'NumbrewArt_menu', NumbrewArt_tall: 'NumbrewArt_tall', NumbrewArt_cafe: 'NumbrewArt_cafe', NumbrewArt_scene: 'NumbrewArt_scene', NumbrewArt_mural: 'NumbrewArt_mural', NumbrewArt_drinks: 'NumbrewArt_drinks', NumbrewArt_more: 'NumbrewArt_more', NumbrewArt_cast: 'NumbrewArt_cast', NumbrewArt_hall: 'NumbrewArt_hall', NumbrewArt_door: 'NumbrewArt_door', Numbrew_link: 'Numbrew_link'}}, SfxKit: {to: 'SfxKit', data: true, of: {SfxPack_ui: 'ui', SfxPack_wood: 'wood', SfxPack_metal: 'metal', SfxPack_win: 'win', SfxPack_body: 'body', SfxPack_toy: 'toy', SfxPack_sport: 'sport', SfxPack_crowd: 'crowd', SfxPack_party: 'party', SfxPack_toon: 'toon', SfxPack_pin: 'pin', SfxPack_bow: 'bow', SfxPack_road: 'road', SfxPack_desk: 'desk', SfxPack_beast: 'beast', SfxPack_work: 'work', SfxPack_heat: 'heat', SfxPack_sea: 'sea', SfxPack_sky: 'sky', SfxPack_songhome: 'songhome', SfxPack_songplay: 'songplay', SfxPack_songwell: 'songwell', SfxPack_card: 'card', SfxPack_page: 'page', SfxPack_step: 'step', SfxPack_stone: 'stone', SfxPack_space: 'space', SfxPack_wild: 'wild', SfxPack_day: 'day', SfxPack_night: 'night', SfxPack_rain: 'rain', SfxPack_storm: 'storm', SfxPack_river: 'river', SfxPack_town: 'town', SfxPack_box: 'box', SfxPack_isle: 'isle', SfxPack_pond: 'pond', SfxPack_dune: 'dune', SfxPack_safari: 'safari', SfxPack_bough: 'bough', SfxPack_marsh: 'marsh', SfxPack_reef: 'reef', SfxPack_arctic: 'arctic', SfxPack_woods: 'woods', SfxPack_brook: 'brook', SfxPack_tide: 'tide', SfxPack_gale: 'gale', SfxPack_lava: 'lava', SfxPack_peak: 'peak', SfxPack_paw: 'paw'}}, WordBoardFull: {to: 'LcFull', of: {WordEnable: 'enable'}}, DashboreeParts: {to: 'GameParts', of: {DashboreeTiles: 'DashboreeTiles', DashboreeRain: 'DashboreeRain', DashboreeDodge: 'DashboreeDodge', DashboreeLava: 'DashboreeLava', DashboreeDash: 'DashboreeDash', DashboreeCups: 'DashboreeCups', DashboreeGravity: 'DashboreeGravity', DashboreeTarget: 'DashboreeTarget', DashboreeStairs: 'DashboreeStairs', DashboreeMaze: 'DashboreeMaze', DashboreeRoad: 'DashboreeRoad', DashboreeTrack: 'DashboreeTrack', DashboreeSpot: 'DashboreeSpot', DashboreeBeat: 'DashboreeBeat', DashboreeTower: 'DashboreeTower', Dashboree_sync: 'Dashboree_sync', Dashboree_link: 'Dashboree_link'}}, BooksParts: {to: 'GameParts', of: {BooksCorner: 'BooksCorner', Book_st1: 'Book_st1', BallSkins: 'BallSkins', AvatarKit: 'AvatarKit', AvatarActing: 'AvatarActing'}}, AvateerWorld: {to: 'AvWorld', of: {AvateerStory_il1: 'story_il1', AvateerIsle1_landing: 'il1.landing', AvateerIsle1_mango: 'il1.mango', AvateerIsle1_camps: 'il1.camps', AvateerIsle1_temple: 'il1.temple', AvateerIsle1_shrine: 'il1.shrine', AvateerIsle1_lotus: 'il1.lotus', AvateerWaterFX: '3d.water', AvateerView3D: '3d.view', AvateerIsle1_temple3d: 'il1.temple3d', AvateerFarm3D: 'il1.farm3d', AvateerLand3D: 'il1.land3d', AvateerKitchen3D: 'il1.kitchen3d', AvateerWheel3D: 'il1.wheel3d', AvateerVillage3D_il1: 'il1.village3d', AvateerDitch3D: 'il1.ditch3d', AvateerPole3D: 'il1.pole3d', AvateerGarden3D_il1: 'il1.garden3d', AvateerMarket3D_il1: 'il1.market3d', AvateerHoneyTree3D_il1: 'il1.honey3d', AvateerCave3D: 'cave3d', AvateerTunnel3D_il1: 'il1.tunnel3d', AvateerIsle2_world3d: 'il2.world3d', AvateerTerrace3D: 'il2.terr3d', AvateerIsle2_farm3d: 'il2.farm3d', AvateerIsle2_craft3d: 'il2.craft3d', AvateerIsle2_water3d: 'il2.water3d', AvateerIsle2_friends3d: 'il2.friends3d', AvateerIsle2_hanami3d: 'il2.hanami3d', AvateerIsle2_boat3d: 'il2.boat3d', AvateerTeaHouse3D_il2: 'il2.tea3d', AvateerRiceSteps3D_il2: 'il2.rice3d', AvateerTown3D_il2: 'il2.town3d', AvateerIsle3_world3d: 'il3.world3d', AvateerIsle3_sand3d: 'il3.sand3d', AvateerIsle3_river3d: 'il3.river3d', AvateerIsle3_craft3d: 'il3.craft3d', AvateerIsle3_water3d: 'il3.water3d', AvateerIsle3_land3d: 'il3.land3d', AvateerIsle3_feast3d: 'il3.feast3d', AvateerHarbor3D_il3: 'il3.harbor3d', AvateerGarden3D_il3: 'il3.garden3d', AvateerMarket3D_il3: 'il3.market3d', AvateerIsle4_folk3d: 'il4.folk3d', AvateerIsle4_world3d: 'il4.world3d', AvateerIsle4_lid3d: 'il4.lid3d', AvateerGlass3D_il4: 'il4.glass3d', AvateerIsle4_lost3d: 'il4.lost3d', AvateerShop3D_il4: 'il4.shop3d', AvateerIsle4_fish3d: 'il4.fish3d', AvateerPier3D_il4: 'il4.pier3d'}}, AvatarKit: {to: 'Motion', of: {MotionTop: 'top', MotionPillar: 'pillar', MotionPrime: 'prime', MotionPrime_thai: 'prime.thai', MotionFuse: 'fuse.a', MotionFuse2: 'fuse', MotionBossFX: 'bossfx', MotionFireball: 'fireball', MotionActs: 'acts', MotionShed: 'shed', MotionSwap: 'swap', MotionFeel: 'feel', MotionSound: 'sound', MotionMore: 'more', MotionTrait: 'trait.a', MotionTrait2: 'trait', MotionMagic: 'magic'}}, WelcomeShow: {to: 'WelcomeShow', of: {WelcomeScene: 'WelcomeScene', IsoKit: 'IsoKit', IsoProps: 'IsoProps', IsoLook_cherry: 'IsoLook_cherry', IsoLook_snow: 'IsoLook_snow', IsoLook_jungle: 'IsoLook_jungle', IsoLook_lava: 'IsoLook_lava', IsoLook_desert: 'IsoLook_desert'}}, IsoProps: {to: 'Props', of: {IsoLook_cherry: 'cherry', IsoLook_desert: 'desert', IsoLook_snow: 'snow', IsoLook_lava: 'lava', IsoLook_coral: 'coral', IsoLook_moon: 'moon', IsoLook_castle: 'castle', IsoLook_realm: 'realm', IsoLook_raptor: 'raptor', IsoLook_bolt: 'bolt', IsoLook_wild: 'wild', IsoLook_kitchen: 'kitchen', IsoLook_horde: 'horde', IsoLook_monster: 'monster', IsoLook_myth: 'myth', IsoLook_reef: 'reef', IsoLook_cloud: 'cloud', IsoLook_wizard: 'wizard', IsoLook_gear: 'gear', IsoLook_detective: 'detective', IsoLook_toybox: 'toybox', IsoLook_dust: 'dust', IsoLook_trail: 'trail', IsoLook_touch: 'touch', IsoLook_isle1: 'isle1', IsoLook_isle1b: 'isle1b', IsoLook_isle1c: 'isle1c', IsoLook_isle1d: 'isle1d', IsoLook_isle1e: 'isle1e', IsoLook_isle1f: 'isle1f', IsoLook_isle2: 'isle2', IsoLook_wonder: 'wonder', IsoLook_wonder2: 'wonder2', IsoLook_wonder3: 'wonder3'}}, SciLab: {to: 'SciLab', of: {SciLab_cosmic: 'cosmic', SciLab_thermo: 'thermo', SciLab_electro: 'electro', SciLab_optics: 'optics', SciLab_acoustics: 'acoustics', SciLab_geo: 'geo', SciLab_bio: 'bio', SciLab_chem: 'chem', SciLab_quantum: 'quantum', SciLab_particle: 'particle'}}, MathQuestParts: {to: 'GameParts', of: {LinkRace: 'LinkRace', MathQuest_words: 'MathQuest_words', MathQuest_tests: 'MathQuest_tests', MathQuest_puzzles: 'MathQuest_puzzles'}}, PolyplotParts: {to: 'GameParts', of: {Polyplot_link: 'Polyplot_link'}}, PultrickParts: {to: 'GameParts', of: {Pultrick_link: 'Pultrick_link', Pultrick_craft: 'Pultrick_craft', Pultrick_team: 'Pultrick_team'}}, WisDeckParts: {to: 'GameParts', of: {WisDeck_link: 'WisDeck_link', WisDeck_tour: 'WisDeck_tour', SignalKit: 'SignalKit', WisDeck_curve: 'WisDeck_curve', WisDeck_curveplay: 'WisDeck_curveplay', WisDeck_curvemap: 'WisDeck_curvemap', WisDeck_curvewild: 'WisDeck_curvewild', WisDeck_curvebins: 'WisDeck_curvebins', WisDeck_curvecode: 'WisDeck_curvecode', WisDeck_curvetemp: 'WisDeck_curvetemp', WisDeck_curvecirc: 'WisDeck_curvecirc', WisDeck_curveeq: 'WisDeck_curveeq', WisDeck_curvegram: 'WisDeck_curvegram', WisDeck_curvegeom: 'WisDeck_curvegeom', WisDeck_curvekeys: 'WisDeck_curvekeys', WisDeck_curveaim: 'WisDeck_curveaim', WisDeck_globe: 'WisDeck_globe', WisDeck_country: 'WisDeck_country', WisDeck_why: 'WisDeck_why'}}, GameFrame: {to: 'GameCovers', of: {Cover_maze: 'maze', Cover_chess: 'chess', Cover_memory: 'memory', Cover_hopper: 'hopper', Cover_robot_adventure: 'robot-adventure', Cover_stacking_sim: 'stacking-sim', Cover_pinball: 'pinball', Cover_turbo: 'turbo', Cover_alignext: 'alignext', Cover_block_drop: 'block-drop', Cover_checkers: 'checkers', Cover_double_up: 'double-up', Cover_pop_blocks: 'pop-blocks', Cover_sweet_swap: 'sweet-swap', Cover_eyes_brain: 'eyes-brain', Cover_geoscout: 'geoscout', Cover_georead: 'georead', Cover_beat_corner: 'beat-corner', Cover_polyplot: 'polyplot', Cover_wisdeck: 'wisdeck', Cover_sla_brall: 'sla-brall', Cover_soul_bopper: 'soul-bopper', Cover_snakeast: 'snakeast', Cover_brawl_buddies: 'brawl-buddies', Cover_minigames: 'minigames', Cover_number_board: 'number-board', Cover_word_board: 'word-board', Cover_number_grid: 'number-grid', Cover_numbrew: 'numbrew', Cover_nurterrace: 'nurterrace', Cover_artifactory: 'artifactory', Cover_math_quest: 'math-quest', Cover_sciencetory: 'sciencetory', Cover_avatarealm: 'avatarealm', Cover_starter: 'starter', Cover_blasoff: 'blasoff', Cover_pyraspike: 'pyraspike', Cover_avateer: 'avateer', Cover_gopalm: 'gopalm', Cover_closecret: 'closecret', Cover_spellspin: 'spellspin', Cover_imaword: 'imaword', Cover_crackaword: 'crackaword', Cover_paintpult: 'paintpult', Cover_boxstery: 'boxstery', Cover_dashboree: 'dashboree', Cover_flingdom: 'flingdom', Cover_nogshot: 'nogshot', Cover_taglight: 'taglight', Cover_sortopus: 'sortopus', Cover_typonster: 'typonster', Cover_gridrone: 'gridrone', Cover_creatursue: 'creatursue', Cover_glowkeep: 'glowkeep', Cover_globearth: 'globearth', Cover_pultrick: 'pultrick', Cover_stellore: 'stellore'}}, BrawlBuddiesParts: {to: 'GameParts', of: {BrawlBuddies_adv: 'BrawlBuddies_adv', BrawlBuddies_sets: 'BrawlBuddies_sets', BrawlBuddies_link: 'BrawlBuddies_link', LinkPads: 'LinkPads', LinkScreens: 'LinkScreens', BrawlBuddies_screens: 'BrawlBuddies_screens'}}, PokadifParts: {to: 'GameParts', of: {Pokadif_cases: 'Pokadif_cases', Pokadif_race: 'Pokadif_race', Pokadif_fx: 'Pokadif_fx', Pokadif_iso: 'Pokadif_iso', Pokadif_guests: 'Pokadif_guests', Pokadif_book: 'Pokadif_book', CreatureKit: 'CreatureKit', LootKit: 'LootKit', GameLogos: 'GameLogos', IsoKit: 'IsoKit', IsoProps: 'IsoProps', IsoLook_jungle: 'IsoLook_jungle', IsoLook_cherry: 'IsoLook_cherry', IsoLook_desert: 'IsoLook_desert', IsoLook_snow: 'IsoLook_snow', IsoLook_farm: 'IsoLook_farm', IsoLook_grow: 'IsoLook_grow', IsoLook_lava: 'IsoLook_lava', IsoLook_coral: 'IsoLook_coral', IsoLook_moon: 'IsoLook_moon', IsoLook_castle: 'IsoLook_castle', IsoLook_realm: 'IsoLook_realm', IsoLook_raptor: 'IsoLook_raptor', IsoLook_bolt: 'IsoLook_bolt', IsoLook_wild: 'IsoLook_wild', IsoLook_kitchen: 'IsoLook_kitchen', IsoLook_horde: 'IsoLook_horde', IsoLook_monster: 'IsoLook_monster', IsoLook_myth: 'IsoLook_myth', IsoLook_reef: 'IsoLook_reef', IsoLook_cloud: 'IsoLook_cloud', IsoLook_wizard: 'IsoLook_wizard', IsoLook_gear: 'IsoLook_gear', IsoLook_detective: 'IsoLook_detective', IsoLook_toybox: 'IsoLook_toybox', IsoLook_dust: 'IsoLook_dust'}}, SlaBrallParts: {to: 'GameParts', of: {SlaBrall_cup: 'SlaBrall_cup', SlaBrall_play: 'SlaBrall_play'}}, SoulBopperParts: {to: 'GameParts', of: {SoulBopper_link: 'SoulBopper_link', LinkPads: 'LinkPads', LinkScreens: 'LinkScreens', SoulBopper_screens: 'SoulBopper_screens'}}, SnakizeParts: {to: 'GameParts', of: {Snakize_link: 'Snakize_link', LinkPads: 'LinkPads', LinkScreens: 'LinkScreens', Snakize_screens: 'Snakize_screens'}}, TurboParts: {to: 'GameParts', of: {Turbo_link: 'Turbo_link', LinkPads: 'LinkPads', LinkScreens: 'LinkScreens', Turbo_screens: 'Turbo_screens'}}, PyraDiveParts: {to: 'GameParts', of: {PyraDive_cups: 'PyraDive_cups', PyraDive_play: 'PyraDive_play', LinkPads: 'LinkPads', PyraDive_link: 'PyraDive_link', LinkScreens: 'LinkScreens', PyraDive_screens: 'PyraDive_screens'}}, BlasOffParts: {to: 'GameParts', of: {BlasOff_cups: 'BlasOff_cups', BlasOff_play: 'BlasOff_play', BlasOff_tale: 'BlasOff_tale', LinkPads: 'LinkPads', BlasOff_link: 'BlasOff_link', LinkScreens: 'LinkScreens', BlasOff_screens: 'BlasOff_screens'}}, TDStoriesParts: {to: 'GameParts', of: {TDBook_dragon: 'TDBook_dragon', TDBook_farmer: 'TDBook_farmer', TDBook_farmer2: 'TDBook_farmer2', TDBook_coral: 'TDBook_coral', TDBook_coral2: 'TDBook_coral2', TDBook_night: 'TDBook_night', TDBook_night2: 'TDBook_night2', TDPaperCook: 'TDPaperCook', TDPages_dragon: 'TDPages_dragon', TDPages_farmer: 'TDPages_farmer', TDPages_coral: 'TDPages_coral', TDPages_night: 'TDPages_night', TDPages_night2: 'TDPages_night2', TDPlaces_dragon: 'TDPlaces_dragon', TDPlaces_farmer: 'TDPlaces_farmer', TDPlaces_coral: 'TDPlaces_coral', TDPlaces_night: 'TDPlaces_night', TDPlaces_night2: 'TDPlaces_night2'}}, ClosecretParts: {to: 'GameParts', of: {Closecret_words: 'Closecret_words', Closecret_more: 'Closecret_more', Closecret_ranks1: 'Closecret_ranks1', Closecret_ranks2: 'Closecret_ranks2', Closecret_ranks3: 'Closecret_ranks3', Closecret_ranks4: 'Closecret_ranks4', Closecret_far1: 'Closecret_far1', Closecret_far2: 'Closecret_far2', Closecret_far3: 'Closecret_far3', Closecret_maps: 'Closecret_maps', WordSwap: 'WordSwap', Closecret_swap: 'Closecret_swap', Closecret_swapwords: 'Closecret_swapwords', Closecret_swap1: 'Closecret_swap1', Closecret_swap2: 'Closecret_swap2', Closecret_swap3: 'Closecret_swap3', Closecret_swap4: 'Closecret_swap4', Closecret_swap5: 'Closecret_swap5'}}, CrackawordParts: {to: 'GameParts', of: {WordSwap: 'WordSwap', Crackaword_link: 'Crackaword_link', Crackaword_chase: 'Crackaword_chase', Crackaword_more: 'Crackaword_more', Crackaword_daily: 'Crackaword_daily', Crackaword_w3: 'Crackaword_w3', Crackaword_w4: 'Crackaword_w4', Crackaword_w5: 'Crackaword_w5', Crackaword_w6: 'Crackaword_w6', Crackaword_w7: 'Crackaword_w7'}}, SpellspinParts: {to: 'GameParts', of: {LinkRace: 'LinkRace', IsoKit: 'IsoKit', IsoProps: 'IsoProps', IsoPropsBloom: 'IsoPropsBloom', IsoLook_farm: 'IsoLook_farm', IsoLook_jungle: 'IsoLook_jungle', IsoLook_cherry: 'IsoLook_cherry', IsoLook_desert: 'IsoLook_desert', IsoLook_snow: 'IsoLook_snow', IsoLook_coral: 'IsoLook_coral'}}, GOpalmParts: {to: 'GameParts', of: {GOpalm_tricks: 'GOpalm_tricks', GOpalm_link: 'GOpalm_link'}}, NogshotParts: {to: 'GameParts', of: {Nogshot_link: 'Nogshot_link', NogshotTV: 'NogshotTV', Nogshot_live: 'Nogshot_live', Nogshot_cup: 'Nogshot_cup'}}, TaglightParts: {to: 'GameParts', of: {Taglight_sync: 'Taglight_sync', Taglight_link: 'Taglight_link'}}, PaintpultParts: {to: 'GameParts', of: {Paintpult_book: 'Paintpult_book', Paintpult_chase: 'Paintpult_chase', Paintpult_link: 'Paintpult_link'}}, GridroneParts: {to: 'GameParts', of: {GridroneTrail: 'GridroneTrail', GridronePlaces: 'GridronePlaces', GridroneEarth: 'GridroneEarth', GridroneGarden: 'GridroneGarden', GridronePost: 'GridronePost', GridroneRescue: 'GridroneRescue', GridroneStamps: 'GridroneStamps', GridroneIcons: 'GridroneIcons', GridroneTricks: 'GridroneTricks', GridronePages: 'GridronePages', GridroneVoyage: 'GridroneVoyage'}}, ThreeProps: {to: 'ThreeProps', of: {ThreeProps_fm: 'fm', ThreeProps_db: 'db', ThreeProps_pp: 'pp', ThreeProps_fl: 'fl', ThreeProps_gf: 'gf', ThreeProps_sp: 'sp', ThreeProps_gk: 'gk', ThreeProps_cr: 'cr', ThreeProps_cf: 'cf', ThreeProps_ck: 'ck', ThreeProps_rf: 'rf', ThreeProps_ds: 'ds', ThreeProps_lv: 'lv', ThreeProps_sl: 'sl', ThreeProps_cs: 'cs', ThreeProps_yd: 'yd', ThreeProps_mz: 'mz', ThreeProps_sb: 'sb', ThreeProps_bx: 'bx', ThreeProps_ar: 'ar', ThreeProps_gc: 'gc', ThreeProps_as: 'as', ThreeProps_co: 'co', ThreeProps_tf: 'tf', ThreeProps_pd: 'pd', ThreeProps_bo: 'bo', ThreeProps_oc: 'oc', ThreeProps_ps: 'ps', ThreeProps_dz: 'dz', ThreeProps_wn: 'wn', ThreeProps_vo: 'vo', ThreeProps_td: 'td', ThreeProps_ta: 'ta', ThreeProps_tu: 'tu', ThreeProps_ts: 'ts', ThreeProps_tl: 'tl', ThreeProps_tk: 'tk', ThreeProps_an: 'an'}}};   // 📦 ip-4a: ONLINE these come as Props.sources({name: {src, alt, integrity}}) instead of a tag (Props.need loads them); offline app + tests inline them (INCLUDE_ALSO_). 🔁 jungle · farm · grow stay eager for one round   // 📏 s2a: SciLab_<lab> online = SciLab.sources, loaded when the lab opens (SciLab.need)   // 📏 s4a: a game part online = GameParts.sources, loaded when its mode opens (GameParts.need)   // 📏 b6a: GameFrame = the 🎬 cover frame + GameCovers core + ONE Cover_<id> file per game (online on demand: GameCovers.need)   // 🔤 bg-3: WordEnable (the ENABLE word list, site data) online = LcFull.sources, loaded when 🏆 Lettercraft Full rules opens (WordBoardFull enableReady)
const INCLUDE_GROUPS_ = {avatar: ['BallSkins', 'AvatarKit']};
const INCLUDE_SKIP_ = {UiKitPlay: ['Landing', 'Gameroom', 'Achievements', 'Collection', 'Setup', 'Room'], FamilyChat: ['Setup']};   // 📏 s3: page FILES that leave out an INCLUDE_ALSO_ file (🏠 shell pages = UiKit core only) — keep on ONE line, the harness + offline build read it
const INCLUDE_ONLY_ = {};   // 📡 od-1: file → the ONLY page files that get it from an INCLUDE_ALSO_ list — keep on ONE line, the harness + offline build read it. ⚠️ lk-8f: it also drops a page's OWN include of that file, so never list a shared kit (LinkKit) here — ⚽ 🔥 get their link files through <Game>Parts
var INCLUDE_PAGE_ = '';   // 📏 s3: the page file doGet is serving (set before evaluate)
// 📦 size-1 → sm-0 (2026-11-14): includes that are NOT in this project (Apps Script refuses to save a project over ≈ 10.45 MB)
// load from the family site instead. WHICH ones is steam-source tools/remote.json; the file names + sha384 fingerprints are in
// RemoteMap.gs, GENERATED by tools/remote.mjs into the deploy copy only (never on Drive, never hand-edited — no hash line here).
// Every tag: site file (integrity = the browser refuses a changed copy) → jsDelivr copy → the 📡 "Can't load this page" card.
// Pages don't change. The 📲 offline app has no RemoteMap.gs → everything inline, like before. ?netfail=1 = see the card.
const REMOTE_BASE_ = 'https://aowu-hub.github.io/steam-data/data/', REMOTE_CDN_ = 'https://cdn.jsdelivr.net/gh/aowu-hub/steam-data@main/data/';   // 🔁 sw-1b: the online app's data lives on aowu-hub/steam-data (fallback only — RemoteMap.gs from tools/remote.mjs wins)
var REMOTE_FAIL_TEST_ = false;   // set by doGet from ?netfail=1
function remoteMap_() { return typeof REMOTE_MAP_ !== 'undefined' ? REMOTE_MAP_ : { base: REMOTE_BASE_, cdn: REMOTE_CDN_, n: {} }; }
const REMOTE_NET_JS_ = "window.SP_NET||(window.SP_NET={ok:{},bad:[],alt:function(f,b,i,n){if(!SP_NET.ok[f])document.write('<script charset=\"utf-8\" src=\"'+b+'\" integrity=\"'+i+'\" crossorigin=\"anonymous\" onload=\"SP_NET.ok[\\''+f+'\\']=1\" onerror=\"SP_NET.fail(\\''+n+'\\')\"><\\/script>')},css:function(l,b,n){if(l.getAttribute('data-alt'))return SP_NET.fail(n);l.setAttribute('data-alt','1');l.href=b},fail:function(n){SP_NET.bad.push(n);if(SP_NET.card)return;SP_NET.card=1;var show=function(){var d=document.createElement('div');d.id='sp-netcard';d.setAttribute('role','alert');d.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(18,14,40,.9);font:16px/1.4 system-ui,-apple-system,Segoe UI,sans-serif';d.innerHTML='<div style=\"background:#fff;color:#222;border-radius:22px;padding:26px 24px;max-width:340px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.45)\"><div style=\"font-size:56px;line-height:1.1\">📡</div><div style=\"font-size:22px;font-weight:800;margin:8px 0 4px\">Can\\'t load this page</div><div style=\"color:#555\">Check the internet, then try again.</div><button type=\"button\" style=\"margin-top:18px;font:inherit;font-size:19px;font-weight:800;color:#fff;background:#7b4fe0;border:0;border-radius:999px;padding:12px 28px;min-height:48px;cursor:pointer\">🔁 Try again</button><div style=\"margin-top:12px;font-size:11px;color:#999\">'+SP_NET.bad.join(' · ')+'</div></div>';d.querySelector('button').onclick=function(){var r=document.referrer;try{if(/^https:\\/\\/script\\.google\\.com\\/macros\\//.test(r)){window.top.location.href=r;return}}catch(e){}location.reload()};document.body.appendChild(d)};if(document.body)show();else document.addEventListener('DOMContentLoaded',show)}});";
function remoteTag_(n) {
  const M = remoteMap_(), x = REMOTE_FAIL_TEST_ ? 'x-netfail-' : '', all = M.n[n] || [], lazy = {};
  all.forEach(p => { if (p[0] === 'lazy') lazy[p[3]] = { src: M.base + x + p[1], alt: M.cdn + x + p[1], integrity: p[2] }; });   // 🏷️ gl-r24: GameLogos logos load on demand (GameLogos.need)
  const more = Object.keys(lazy).length ? '\n<script>window.' + n + '&&' + n + '.sources&&' + n + '.sources(' + JSON.stringify(lazy) + ')</script>' : '';
  return '<script>' + REMOTE_NET_JS_ + '</script>\n' + all.filter(p => p[0] !== 'lazy').map(p => {
    const f = p[1], a = M.base + x + f, b = M.cdn + x + f, sri = ' integrity="' + p[2] + '" crossorigin="anonymous"' + (p[3] ? ' id="' + p[3] + '"' : '');   // 📦 sm-1: a block's id travels with it
    if (p[0] === 'css') return '<link rel="stylesheet" href="' + a + '"' + sri + ' onerror="SP_NET.css(this,\'' + b + '\',\'' + n + '\')">';
    return '<script charset="utf-8" src="' + a + '"' + sri + ' onload="SP_NET.ok[\'' + f + '\']=1"></script>\n<script>SP_NET.alt(\'' + f + '\',\'' + b + '\',\'' + p[2] + '\',\'' + n + '\')</script>';
  }).join('\n') + more;
}
// on-demand data (WisStock, WisDeck pictures): the file's code when it is in the project (📲 offline app), else {src, alt, integrity}
function remoteBody_(n) {
  try { return HtmlService.createHtmlOutputFromFile(n).getContent().replace(/^[\s\S]*?<script>/, '').replace(/<\/script>[\s\S]*$/, ''); }
  catch (e) { const M = remoteMap_(), p = (M.n[n] || [])[0]; return p ? { src: M.base + p[1], alt: M.cdn + p[1], integrity: p[2] } : ''; }
}
function include(name) {
  const M = remoteMap_().n, L = INCLUDE_LAZY_[name] || null, lazy = {};   // 📦 ip-4a: an INCLUDE_LAZY_ file on the site = one sources line, loaded on demand (Props.need)
  const packs = L && L.data ? Object.keys(L.of).filter(n => M[n]) : [];   // 🔊 snd-1: data: true = sound packs, only listed when they are on the site (📲 offline app: getSfxPack hands them out one by one)
  const out = [name].concat(INCLUDE_ALSO_[name] || [], packs).filter(n => !(INCLUDE_SKIP_[n] && INCLUDE_SKIP_[n].indexOf(INCLUDE_PAGE_) >= 0) && !(INCLUDE_ONLY_[n] && INCLUDE_ONLY_[n].indexOf(INCLUDE_PAGE_) < 0)).map(n => {   // 📡 od-1: + INCLUDE_ONLY_   // 📏 s3: skip list
    if (n !== name && INCLUDE_LAZY_[n] && INCLUDE_LAZY_[n].data) return include(n);   // 🔊 snd-2a: SfxKit comes with UiKit and brings its own list of sound packs
    const p = L && L.of[n] && M[n], one = p && p.length === 1 && p[0][0] === 'js' ? p[0] : null;
    if (L && L.css && p && p.length === 2 && p[0][0] === 'css' && p[1][0] === 'js') { const R = remoteMap_(), x = REMOTE_FAIL_TEST_ ? 'x-netfail-' : '', at = q => ({ src: R.base + x + q[1], alt: R.cdn + x + q[1], integrity: q[2] }); lazy[L.of[n]] = Object.assign(at(p[1]), { css: at(p[0]) }); return null; }   // 🛋️ rf-1: a kit with a style block may wait too (css: true — only a loader that knows .css, like Room3D, asks for it)
    if (one) { const R = remoteMap_(), x = REMOTE_FAIL_TEST_ ? 'x-netfail-' : ''; lazy[L.of[n]] = { src: R.base + x + one[1], alt: R.cdn + x + one[1], integrity: one[2] }; return null; }
    // 📌 pk-7c: a member the site cut into a core + its own lazy files (🏷️ GameLogos) = the core as one source + '<name>@lazy' = {id: file}
    const cut = !one && p && p.filter(q => q[0] !== 'lazy').length === 1 && p.filter(q => q[0] !== 'lazy')[0][0] === 'js' ? p.filter(q => q[0] !== 'lazy')[0] : null;
    if (cut) { const R = remoteMap_(), x = REMOTE_FAIL_TEST_ ? 'x-netfail-' : '', more = {};
      lazy[L.of[n]] = { src: R.base + x + cut[1], alt: R.cdn + x + cut[1], integrity: cut[2] };
      p.filter(q => q[0] === 'lazy').forEach(q => { more[q[3]] = { src: R.base + x + q[1], alt: R.cdn + x + q[1], integrity: q[2] }; });
      if (Object.keys(more).length) lazy[L.of[n] + '@lazy'] = more;
      return null; }
    return M[n] ? remoteTag_(n) : HtmlService.createHtmlOutputFromFile(n).getContent();
  }).filter(t => t !== null).join('\n');
  return out + (Object.keys(lazy).length ? '\n<script>window.' + L.to + '&&' + L.to + '.sources&&' + L.to + '.sources(' + JSON.stringify(lazy) + ')</script>' : '');
}
function includeGroup(group) { return (INCLUDE_GROUPS_[group] || []).map(include).join('\n'); }

/* ============ ONE-TIME SETUP ============ */
function setupDataCenter() {
  const ss = ss_();

  setupGamesTab(ss);
  setupLevelsTab(ss);
  setupProfilesTab(ss);
  setupProgressTab(ss);
  setupSettingsTab(ss);
  ensureProfilesSchema_(ss.getSheetByName('Profiles'));

  // remove the default blank "Sheet1" if it's still empty and unused
  const blank = ss.getSheetByName('Sheet1');
  if (blank && blank.getLastRow() === 0) ss.deleteSheet(blank);
}

function setupGamesTab(ss) {
  let sh = ss.getSheetByName('Games');
  if (!sh) sh = ss.insertSheet('Games');
  if (sh.getLastRow() > 0) return; // already seeded

  const headers = ['GameID', 'GameName', 'SkillLevel', 'STEAMFocus', 'Status', 'PageRoute', 'Icon', 'Description'];
  const rows = [
    ['color-match', 'Color Match', '4-5, non-reader', 'Colors / Sorting', 'Live', 'minigames', '🎨', 'Tap the shape matching the color shown'],
    ['count-match', 'Count & Match', '4-5, non-reader', 'Counting / Math', 'Live', 'minigames', '🔢', 'Tap the fruit group matching the number shown'],
    ['code-robot', 'Code the Robot', '4-5, non-reader', 'Coding / Sequencing', 'Live', 'minigames', '🤖', 'Plan arrow moves to send the robot to the star'],
    ['stacking-sim', 'Shaped Box Stacking Sim', 'mixed / whole family', 'Mixed', 'Live', 'stacking', '🏗️', 'Drag and stack boxes without toppling; series unlock over time'],
  ];

  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#2CA6DE').setFontColor('#FFFFFF');
  sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
  sh.setFrozenRows(1);
  sh.autoResizeColumns(1, headers.length);
}

function setupLevelsTab(ss) {
  let sh = ss.getSheetByName('Levels');
  if (!sh) sh = ss.insertSheet('Levels');
  if (sh.getLastRow() > 0) return;

  const headers = ['GameID', 'SeriesID', 'SeriesName', 'LevelID', 'LevelName', 'PieceCount', 'UnlockOrder', 'Status'];
  const rows = [
    ['stacking-sim', 'building', 'Building Series', 1, 'Cozy Cottage', 3, 1, 'Live'],
    ['stacking-sim', 'building', 'Building Series', 2, 'Clock Tower', 5, 2, 'Live'],
    ['stacking-sim', 'building', 'Building Series', 3, 'Sky Tower', 7, 3, 'Live'],
    ['stacking-sim', 'vehicle', 'Vehicle Series', '', '', '', '', 'Coming Soon'],
    ['stacking-sim', 'animal', 'Animal Series', '', '', '', '', 'Coming Soon'],
    ['stacking-sim', 'insect', 'Insect Series', '', '', '', '', 'Coming Soon'],
    ['stacking-sim', 'dino', 'Dinosaur Series', '', '', '', '', 'Coming Soon'],
    ['stacking-sim', 'castle', 'Fantasy Castle Series', '', '', '', '', 'Coming Soon'],
  ];

  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#2CA6DE').setFontColor('#FFFFFF');
  sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
  sh.setFrozenRows(1);
  sh.autoResizeColumns(1, headers.length);
}

function setupProfilesTab(ss) {
  let sh = ss.getSheetByName('Profiles');
  if (!sh) sh = ss.insertSheet('Profiles');
  if (sh.getLastRow() > 0) return;

  const headers = ['Name', 'Age', 'CreatedDate', 'Active'];
  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#2CA6DE').setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
  sh.autoResizeColumns(1, headers.length);
}

function setupProgressTab(ss) {
  let sh = ss.getSheetByName('Progress');
  if (!sh) sh = ss.insertSheet('Progress');
  if (sh.getLastRow() > 0) return;

  const headers = ['Name', 'GameID', 'SeriesID', 'UnlockedLevel', 'Tokens', 'LastPlayed'];
  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#2CA6DE').setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
  sh.autoResizeColumns(1, headers.length);
}

function setupSettingsTab(ss) {
  let sh = ss.getSheetByName('Settings');
  if (!sh) sh = ss.insertSheet('Settings');
  if (sh.getLastRow() > 0) return;

  const headers = ['Key', 'Value'];
  const rows = [
    ['AdminPIN', '1234'],
    ['ScreenTime_4-5', '15'],
    ['ScreenTime_6-7', '20'],
    ['ScreenTime_8-9', '30'],
    ['ScreenTime_10+', '45'],
    ['ScreenTimeLockEnabled', 'TRUE'],
    ['Theme', 'classic'],
    ['InterfaceColor', '#C97B5D'],
    ['AmbientSound', 'none'],
    ['SoundEnabled', 'TRUE'],
    ['SoundVolume', '60'],
    ['MazeEffects', 'TRUE'],
  ];
  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#2CA6DE').setFontColor('#FFFFFF');
  sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
  sh.setFrozenRows(1);
  sh.autoResizeColumns(1, headers.length);
}

// Migrates an older 2-column Profiles tab (Name, CreatedDate) to the current
// 4-column schema (Name, Age, CreatedDate, Active) in place. Safe to call on
// every request — it's a no-op once the sheet already has the new headers.
function ensureProfilesSchema_(sh) {
  const width = Math.max(sh.getLastColumn(), 1);
  const headers = sh.getRange(1, 1, 1, width).getValues()[0];
  if (headers[0] === 'Name' && headers[1] === 'Age' && headers[2] === 'CreatedDate' && headers[3] === 'Active') return;

  const lastRow = sh.getLastRow();
  const numRows = Math.max(lastRow - 1, 0);
  let existing = [];
  if (numRows > 0) {
    // Old schema was [Name, CreatedDate]; only read the columns we know exist.
    const oldWidth = Math.min(width, 2);
    existing = sh.getRange(2, 1, numRows, oldWidth).getValues();
  }
  sh.getRange(1, 1, 1, 4).setValues([['Name', 'Age', 'CreatedDate', 'Active']]).setFontWeight('bold').setBackground('#2CA6DE').setFontColor('#FFFFFF');
  if (numRows > 0) {
    const rebuilt = existing.map(r => [r[0], '', r[1] || new Date(), true]);
    sh.getRange(2, 1, numRows, 4).setValues(rebuilt);
  }
  sh.setFrozenRows(1);
}

/* ============ ROUTER ============ */
function doGet(e) {
  REMOTE_FAIL_TEST_ = !!(e && e.parameter && e.parameter.netfail);   // 📦 sm-0: ?netfail=1 → every site file points nowhere → the 📡 card (to check it on a device)
  if (e && e.parameter && e.parameter.api) return poseApi_(e);   // 📷 Pose Party camera door API (PoseParty.gs)
  const page = (e && e.parameter && e.parameter.page) || 'home';
  const map = {
    home: 'Landing',       // Landing.html is now the player dashboard
    gameroom: 'Gameroom',  // Gameroom.html is the old tile-grid game picker
    minigames: 'SteamPlayground',
    stacking: 'StackingSim',
    blockdrop3d: 'BlockDrop3D',   // 🧱🧊 Block Drop 3D "The Crane's Long Night" (🧊 Classic 3D, c3-bd2) — opened from the Block Drop cover's 2D | 3D switch; scores = game 'block-drop3d'
    stackit3d: 'StackIt3D',   // 📦🧊 Stack It 3D "Escape Tower" (🧊 Classic 3D, c3-st1 look test) — opened from the Stack It cover's 2D | 3D switch from c3-st2; scores = game 'stacking-sim3d' (c3-st2)
    setup: 'Setup',
    achievements: 'Achievements',
    maze: 'Maze',
    maze3d: 'Maze3D',   // 🧭🧊 Maze 3D (🧊 Classic 3D, c3-mz1 + c3-mz2) — opened from the Maze cover's 2D | 3D switch; scores = game 'maze3d' (LEVEL_GAMES + RECORD_GAMES)
    pinball3d: 'Pinball3D',   // 🎯🧊 Pinball 3D (🧊 Classic 3D, c3-pb2) — Grandma Pell's Back Room, opened from the Pinball cover's 2D | 3D switch; scores = game 'pinball3d' (LEVEL_GAMES + RECORD_GAMES)
    robot: 'CodeRobot',
    checkers: 'Checkers',
    chess: 'Chess',
    pinball: 'Pinball',
    hopper: 'Hopper',
    turbo: 'Turbo',
    memory: 'Memory',
    mathquest: 'MathQuest',
    doubleup: 'DoubleUp',
    blockdrop: 'BlockDrop',
    popblocks: 'PopBlocks',
    numbergrid: 'NumberGrid',
    numberboard: 'NumberBoard',
    wordboard: 'WordBoard',
    sweetswap: 'SweetSwap',
    beatcorner: 'BeatCorner',
    slabrall: 'SlaBrall',
    blasoff3d: 'BlasOff3D',   // ⚽🧊 BlasOff 3D: penalties + Street 1v1 (⚽ BlasOff chat, bo3-2) — scores = its own board, game 'blasoff3d'
    blasoff: 'BlasOff',   // ⚽ BlasOff: soccer with your avatar (plan BlasOff) — keep on its own line
    brawlbuddies: 'BrawlBuddies',   // 🥊 Brawl Buddies (plan 11i)
    alignext: 'Alignext',
    soulbopper: 'SoulBopper',   // 👻💣 Soul Bopper (plan 11l)   // 🔴 Alignext: Drop + ❌⭕ Omnifile (plan 11x)
    snakize: 'Snakize',
    polyplot: 'Polyplot',

    wisdeck: 'WisDeck',   // 🃏 WisDeck: learn-by-quiz card game (plan 11z)
    eyesbrain: 'EyesBrainRiot',   // 👀🧠 Eyes Brain Riot: number memory (plan 11k) — keep on its own line (another route's comment once swallowed it → Dashboard)
    georead: 'GeoRead',   // 🔤 GeoRead: phonics with letter boxes (plan GeoRead) — keep on its own line
    geoscout: 'GeoScout',   // 🔢 GeoScout: number blocks + balance scale (Geometric · Scale · Count) — keep on its own line
    pokadif: 'Pokadif',   // 🔍 Pokadif: poke the difference (pk-1) — keep on its own line
    pyradive: 'PyraDive',   // 🔥 PyraDive: Drive · Dink · Dunk (🏐 PyraSpike volleyball, pd-1) — keep on its own line
    pyradive3d: 'PyraDive3D',   // 🔥🧊 PyraDive 3D (pd3-1): volleyball on the left, takraw on the right; scores = game 'pyradive3d' (pd3-6)
    artifactory: 'Artifactory',   // 🏭 Artifactory: the maker app (server in ArtifactoryCode.gs) — keep on its own line
    tdstories: 'TDStories',   // 🏰 TD-Stories: tower-defence story books (+ 🧬 SkillKit shared library) — keep on its own line
    sciencetory: 'Sciencetory',   // 🔬 Sciencetory: the science lab for your crafted things (server in SciencetoryCode.gs, sc-1) — keep on its own line
    isotest: 'IsoTest',   // 🧱 IsoKit test page (iso-1, hidden — not in the Gameroom): diamond map, 40 walkers, minimap, speed meter — keep on its own line
    isoprops: 'IsoPropsLab',   // 🌳 IsoProps lab (ip-1, hidden — not in the Gameroom): the shared 2.5D props catalogue on a real map — keep on its own line
    avateer: 'Avateer',   // 🧳 Avateer (av-s1c 2026-11-27: ONLINE — Games-tab row + Gameroom card + 🆕 news) — keep on its own line
    avatarealm: 'AvataRealm',   // 🏰⚔️ AvataRealm (ar-r0b speed page ?page=avatarealm&proto=1 · ar-r1c-b: a real Gameroom game now) — keep on its own line
    avatarealm3d: 'AvataRealm3D',   // ⚔️🧊 AvataRealm's 3D battle (ar3-1b) — opened as ?page=avatarealm&view=3d (&mode=0…5 = level); same game, levels + score book as avatarealm — keep on its own line
    creatures: 'CreatureLab',   // 🐾 CreatureKit lab (av-r0c, hidden — not in the Gameroom): every creature, size ladder, battle zoom, map frames, pets — keep on its own line
    loot: 'LootLab',   // 🎁 LootKit lab (av-r0d3, hidden — not in the Gameroom): rarities, rolls + shows, bag, sticker book — keep on its own line
    wear: 'WearLab',   // 👕 AvatarWear lab (av-wear2, hidden — not in the Gameroom): every worn look on your avatar, island tiers, Sky God, Prime forms, my look, lying drops — keep on its own line
    threelab: 'ThreeLab',   // 🧊 3DKit look test T0 (3d-t0, hidden — not in the Gameroom): cute low-poly 3D (Three.js 0.187.0 via the page's importmap) — ④ River Temple islet + 3-head Phaya Naga — keep on its own line
    avateer3d: 'AvateerIsle3D',   // 🧳 Avateer ④ River Temple 3D test door (av-3d1 → av-3d3a-f: now only sends you to ?page=avateer&view=3d = the one 3D world on ④) — keep on its own line
    throwlab: 'ThrowLab',   // 🎯 fl-c1 throw kits look test (hidden — not in the Gameroom): ThrowKit · ThrowKit3D · GaugeKit (+ juice) · GaugeKitSkins (22 skins) on ThreeKit — 🗡️ javelin (free aim → READY → run-up → skin gauge) + ⛳ drag
    craft: 'CraftLab',   // 🔨 CraftKit lab (av-r0i, hidden — not in the Gameroom): 🛒 shop · ⚒️ blacksmith · 🍳 cook · 🧱 materials — keep on its own line
    starter: 'GameStarter',   // 🧩 GameStarter (🧱 B4a, hidden — not in the Gameroom): the starting point for every new game (⭐ Star Catch demo) — keep on its own line
    nurterrace: 'Nurterrace',   // 🪴 Nurterrace (nur-r1, open since nur-r8) — keep on its own line
    iotaspark: 'IotaVisit',   // 💛 Iotaspark (is-2, Soon = not in the Gameroom yet) — keep on its own line
    ideacity: 'IdeaCity',   // 🏙️ Idea City, the 3D city the child builds (ic-3, 🏙️ Idea City chat), hidden: not in the Gameroom until Aowu says so — keep on its own line
    iotaarena: 'IotaArenaPage',   // ⚔️ the arena of Iotaspark (is-16, Soon: only reached from the front page of Iotaspark) — keep on its own line
    treasode: 'Treasode',   // 🗺️ Treasode, the 3D puzzle house (td-r1, 🗺️ Treasode chat): not in the Gameroom yet (look OK, Aowu 2027-01-02 09:57) — keep on its own line
    gearide: 'Flingfort',   // ⚙️ Gearide (ff-d9, 🫙 Gearide chat; the code files keep the name Flingfort) — keep on its own line
    stellore: 'Stellore',   // ☄️ Stellore (st-r0, 🧱 new_game.py) — keep on its own line
    pultrick: 'Pultrick',   // 🪝 Pultrick (pul-r0, 🧱 new_game.py) — keep on its own line
    numbrew: 'Numbrew',   // 🧪 Numbrew 24 (nb-r1, 🧱 new_game.py) — keep on its own line
    globearth: 'Globearth',   // 🌋 Globearth (ge-r0, 🧱 new_game.py) — keep on its own line
    glowkeep: 'Glowkeep',   // 🏮 Glowkeep TD (gk-r0, 🧱 new_game.py) — keep on its own line
    creatursue: 'Creatursue',   // 🔭 Creatursue (cs-r0, 🧱 new_game.py) — keep on its own line
    gridrone: 'Gridrone',   // 🛸 Gridrone (gd-r0, 🧱 new_game.py) — keep on its own line
    typonster: 'Typonster',   // 👾 Typonster (ty-r0, 🧱 new_game.py) — keep on its own line
    sortopus: 'Sortopus',   // 🐙 Sortopus (sort-b1, 🧱 new_game.py) — keep on its own line
    taglight: 'Taglight',   // 💡 Taglight (tg-r0, 🧱 new_game.py) — keep on its own line
    nogshot: 'Nogshot',   // ⛳ Nogshot (nog-r1, 🧱 new_game.py) — keep on its own line
    flingdom: 'Flingdom',   // 🎯 Flingdom (fl-c2, 🧱 new_game.py) — keep on its own line
    dashboree: 'Dashboree',   // 🎉 Dashboree (db-r0a, 🧱 new_game.py) — keep on its own line
    boxstery: 'Boxstery',   // 🗝️ Boxstery (pb-r0, 🧱 new_game.py) — keep on its own line
    paintpult: 'Paintpult',   // 🏝️ Paintpult (paintpult-r0, 🧱 new_game.py) — keep on its own line
    crackaword: 'Crackaword',   // 🔐 Crackaword (cw-r0, 🧱 new_game.py) — keep on its own line
    imaword: 'ImaWord',   // 🖼️ ImaWord (iw-r1, 🧱 new_game.py) — keep on its own line
    spellspin: 'Spellspin',   // 🌀 SpellSpin (ss-r0, 🧱 new_game.py) — keep on its own line
    closecret: 'Closecret',   // 🌡️ Closecret (cc-r0, 🧱 new_game.py) — keep on its own line
    gopalm: 'GOpalm',   // ⚫⚪ GOpalm (gp-r0, 🧱 new_game.py) — keep on its own line
    story: 'StoryLab',   // 📜 StoryKit lab (av-r0e3, hidden — not in the Gameroom): islet with quest markers + pins, talk scenes, quest board, Chronicle, cards — keep on its own line
    fxgallery: 'FxGallery',   // 🎬 ActionFX gallery (fx-1a, hidden — not in the Gameroom): every action move + its own effect — keep on its own line
    moodlab: 'MoodLab',   // 🎵 Mood Lab (24u-a, hidden — not in the Gameroom): listen to every game's ambient mood — keep on its own line
    pickit: 'PicKit',   // 🩺 Picture check (pk-0, 🃏 WisDeck chat, hidden — not in the Gameroom): every picture of the shared 🖼️ Picture Pool on THIS device — keep on its own line
    station: 'Station',   // 📺 Game Station (st-1, 📡 puzzle chat): the TV is a station, phones join once + vote the next game — keep on its own line
    workshop: 'Artifactory',   // 🔨 old Workshop address → Artifactory's Furniture Workshop area (af-1)
    room: 'Room',
    collection: 'Collection',
    posecam: 'PoseCam',
    poseparty: 'PoseLaunch',   // 📷 Pose Party: the card opens the launch page → GitHub camera door (PoseParty.gs)    // 📷 Pose Party camera test (plan 11j S1; saves via PoseTest.gs)
  };
  const file = map[page === 'avatarealm' && e && e.parameter && e.parameter.view === '3d' ? 'avatarealm3d' : page] || 'Landing';   // 🧳 av-3d2a: ?page=avateer&view=3d opens Avateer itself with the 🧊 3D view on (was the separate AvateerIsle3D page, av-3d1)
  // Every page is served as a template (not a plain HtmlOutput) so it can
  // receive the absolute deployed web app URL. In-app navigation MUST use
  // this absolute URL rather than a relative "?page=..." href, since a
  // relative link resolves against the googleusercontent.com content-serving
  // origin the page is actually loaded from, not the /exec URL, and
  // silently returns a blank page.
  INCLUDE_PAGE_ = file;   // 📏 s3: include() leaves out INCLUDE_SKIP_ files for this page
  const template = HtmlService.createTemplateFromFile(file);
  template.webAppUrl = ScriptApp.getService().getUrl();
  // The active player is carried between pages as a URL param (?player=Name)
  // rather than in localStorage/window.storage, so it's available server-side
  // on every page load and works the same on a shared tablet with no login.
  template.player = (e && e.parameter && e.parameter.player) || '';
  // Same reasoning for the running screen-time session: sessionStart (epoch
  // ms, set client-side the moment "Let's Play" is clicked) and durationMin
  // (looked up by the player's age at that moment) ride along on every link
  // within a play session so Gameroom can rebuild the countdown on each
  // page load without any client-side storage.
  template.sessionStart = (e && e.parameter && e.parameter.sessionStart) || '';
  template.durationMin = (e && e.parameter && e.parameter.durationMin) || '';
  // Mini games: open one game straight away (?game=color-match ...).
  template.game = (e && e.parameter && e.parameter.game) || '';
  template.mode = (e && e.parameter && e.parameter.mode) || '';   // ✨ modes-1: open a game straight in one way to play (after the player pick)
  template.page = page;   // which page this is (the 💬 Tell us button sends it with feedback)
  return template.evaluate()
    .setTitle('STEAM Playground')
    .setFaviconUrl('https://aowu-hub.github.io/steam-playground/icons/favicon-32.png')   // 📲 b6d: the tab icon = the new 🎮 logo (B2-4, drawn by Test Harness/icons/make_icons.js)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no');   // 👆 nz-1: no zoom in games (Aowu 2026-11-13)
}

/* ============ DATA ACCESS (called from HTML via google.script.run) ============ */
// google.script.run's client-side deserializer cannot reliably handle a raw
// Date object anywhere in the returned payload (it silently comes back as
// null, or crashes the client runtime for larger payloads). Every place
// below that turns Sheet rows into plain objects for the client routes
// through this helper so no Date ever crosses the bridge unconverted.
function rowsToObjects_(headers, rows) {
  return rows.map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      const v = row[i];
      obj[h] = (v instanceof Date) ? v.toISOString() : v;
    });
    return obj;
  });
}

// Speed (2026-11-03): the Games and Profiles tabs are read once per request, not 5–17 times.
let GAMES_MEMO_ = null, PROFILES_MEMO_ = null;
function getGames() {
  if (GAMES_MEMO_ && GAMES_MEMO_.ss === ss_()) return GAMES_MEMO_.rows.map(o => Object.assign({}, o));
  const sh = ss_().getSheetByName('Games');
  const values = sh.getDataRange().getValues();
  const headers = values.shift();
  const rows = rowsToObjects_(headers, values);
  GAMES_MEMO_ = { ss: ss_(), rows: rows };
  return rows.map(o => Object.assign({}, o));
}

function getLevels(gameId) {
  const sh = ss_().getSheetByName('Levels');
  const values = sh.getDataRange().getValues();
  const headers = values.shift();
  return rowsToObjects_(headers, values).filter(row => row.GameID === gameId);
}

function getOrCreateProfile(name) {
  const sh = ss_().getSheetByName('Profiles');
  ensureProfilesSchema_(sh);
  PROFILES_MEMO_ = null;   /* this function may change the tab */
  const values = sh.getDataRange().getValues();
  const exists = values.some(row => row[0] === name);
  if (!exists) {
    sh.appendRow([name, '', new Date(), true]);
  }
  return { name: name };
}

function listProfiles() {
  const sh = ss_().getSheetByName('Profiles');
  ensureProfilesSchema_(sh);
  PROFILES_MEMO_ = null;   /* this function may change the tab */
  const values = sh.getDataRange().getValues();
  values.shift();
  return values.map(row => row[0]).filter(String);
}

/* ============ PLAYERS (added only from the Landing dashboard) ============ */
// Players are only ever CREATED from the Landing dashboard's player
// management UI (item 1) — the individual game pages only let you SELECT
// from the players already created here.
function createProfile(name, age) {
  const sh = ss_().getSheetByName('Profiles');
  ensureProfilesSchema_(sh);
  PROFILES_MEMO_ = null;   /* this function may change the tab */
  const values = sh.getDataRange().getValues();
  const exists = values.some(row => row[0] === name);
  if (exists) {
    throw new Error('A player named "' + name + '" already exists.');
  }
  sh.appendRow([name, '', new Date(), true]);
  // Age groups like "4-5" look like dates to Sheets, so the cell is set to plain text first.
  if (age) sh.getRange(sh.getLastRow(), 2).setNumberFormat('@').setValue(String(age));
  return { name: name, age: age || '' };
}

// Full player list with Age/Active, for the dashboard's player manager and
// for each game's select-only login screen (which filters to Active===true).
function listProfilesFull() {
  if (PROFILES_MEMO_ && PROFILES_MEMO_.ss === ss_()) return PROFILES_MEMO_.rows.map(o => Object.assign({}, o));
  const sh = ss_().getSheetByName('Profiles');
  ensureProfilesSchema_(sh);
  PROFILES_MEMO_ = null;   /* this function may change the tab */
  const values = sh.getDataRange().getValues();
  const headers = values.shift();
  // Repair ages Sheets turned into dates ("4-5" became 5 April): back to "4-5", saved as plain text.
  values.forEach((row, i) => {
    if (row[1] instanceof Date) {
      row[1] = ageFromDate_(row[1]);
      try { sh.getRange(i + 2, 2).setNumberFormat('@').setValue(row[1]); } catch (e) {}
    }
  });
  const rows = rowsToObjects_(headers, values).filter(row => row.Name);
  PROFILES_MEMO_ = { ss: ss_(), rows: rows };
  return rows.map(o => Object.assign({}, o));
}
function ageFromDate_(d) { return (d.getMonth() + 1) + '-' + d.getDate(); }

function setProfileActive_(name, active) {
  const sh = ss_().getSheetByName('Profiles');
  ensureProfilesSchema_(sh);
  PROFILES_MEMO_ = null;   /* this function may change the tab */
  const values = sh.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === name) {
      sh.getRange(i + 1, 4).setValue(active);
      return { ok: true };
    }
  }
  return { ok: false };
}
function deactivateProfile(name) { return setProfileActive_(name, false); }
function reactivateProfile(name) { return setProfileActive_(name, true); }

function removeProfile(name) {
  const sh = ss_().getSheetByName('Profiles');
  ensureProfilesSchema_(sh);
  PROFILES_MEMO_ = null;   /* this function may change the tab */
  const values = sh.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === name) {
      sh.deleteRow(i + 1);
      return { ok: true };
    }
  }
  return { ok: false };
}

/* ============ SETTINGS (Admin/Parent controls) ============ */
function getSettingsSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName('Settings');
  if (!sh) { setupSettingsTab(ss); sh = ss.getSheetByName('Settings'); }
  return sh;
}

/* 🛡️ wd-1 (✨ polish chat 2026-11-15): the smallest server call — UiKit's no-hang guard checks the line with it when a tab comes back. */
function wdPing() { return 1; }

// 🔒 ui-chat2: a page may never get the grown-up PIN or a player's PIN code (whoever has them can read the family's messages).
// Server code reads getSettings_(); everything that goes to a page is publicSettings_(…): AdminPIN is left out, PlayerPIN_ / PlayerPIC_<name> say only 'set'.
function publicSettings_(st) { const o = {}; Object.keys(st || {}).forEach(k => { if (k === 'AdminPIN' || k.indexOf('PlayerWAY_') === 0) return; o[k] = /^PlayerPI[NC]_/.test(k) ? (st[k] ? 'set' : '') : st[k]; }); return o; }
function getSettings() { return publicSettings_(getSettings_()); }
function getSettings_() {
  const sh = getSettingsSheet_();
  const values = sh.getDataRange().getValues();
  values.shift();
  const settings = {};
  values.forEach(row => { if (row[0]) settings[row[0]] = row[1]; });
  return settings;
}

function saveSetting_(key, value) {   // 🔒 ui-chat2: not callable from a page (it could overwrite a PIN)
  const sh = getSettingsSheet_();
  const values = sh.getDataRange().getValues();
  // 📲 off-2: column C "Updated" = when the value was set (on a replayed offline result: when it was played — OfflineSync.gs).
  // While a CHOICE (avatar, look, room…) from an offline device is replayed, a value set LATER on another device is kept (newest wins).
  const dash = () => { if (/^(Avatar|House)_/.test(key) && typeof dashTouch_ === 'function') dashTouch_(); };   // 🔁 db-1: after the write, open Dashboards look again
  const stamp = new Date(), newest = typeof OFFLINE_NEWEST_ !== 'undefined' && OFFLINE_NEWEST_;
  if (values.length && values[0][0] === 'Key' && !values[0][2]) sh.getRange(1, 3).setValue('Updated');
  // 🎴 gr-2: EVERY row with this key gets the value. Two rows for one key (two first saves at the same moment) used to make
  // reads (getSettings = last row) and writes (= first row) use different rows → the setting "never saved again".
  const rows = [];
  for (let i = 1; i < values.length; i++) if (values[i][0] === key) rows.push(i);
  if (rows.length) {
    const prev = Math.max.apply(null, rows.map(i => values[i][2] && typeof values[i][2].getTime === 'function' ? values[i][2].getTime() : 0));
    if (newest && prev > stamp.getTime()) return { ok: true, kept: 'newer' };
    rows.forEach(i => sh.getRange(i + 1, 2, 1, 2).setValues([[value, stamp]]));
    dash();
    return { ok: true };
  }
  sh.appendRow([key, value, stamp]); dash();
  return { ok: true };
}

function saveSettings(obj) {
  Object.keys(obj || {}).filter(key => key !== 'AdminPIN' && !/^Player(PIN|PIC|WAY)_/.test(key)).forEach(key => saveSetting_(key, obj[key]));   // 🔒 PINs only through setAdminPin / setPlayerPin
  return { ok: true };
}

// ⭐ Favourite games per player (Gameroom): Settings `Fav_<Name>` = JSON list of GameIDs, in the order they were starred.
// 🎵 24u-a ambient moods: music on / off + volume PER PLAYER (Settings `Music_<Name>` = {on, v, at}); newest tap wins, so a late
// answer or an offline replay never overwrites a newer choice. UiKit reads it back in UISound.applySettings (every game boot sends settings).
function saveMusic(name, on, v, at, fx, acc) {   // 🗣️ an-4: + acc = reading-voice accent   // 🔊 an-2: + fx = 🔊 Effects level
  name = String(name || '').slice(0, 40);
  if (!name) return { ok: false };
  const vol = Math.max(0, Math.min(1, Number(v)));
  const rec = { on: on !== false && on !== 'false', v: isNaN(vol) ? 0.35 : Math.round(vol * 100) / 100, at: Number(at) || Date.now() };
  let old = null; try { old = JSON.parse(getSettings_()['Music_' + name] || 'null'); } catch (e) {}
  if (old && Number(old.at) > rec.at) return { ok: true, kept: 'newer' };
  const f = Number(fx); if (fx != null && fx !== '' && !isNaN(f)) rec.fx = Math.round(Math.max(0, Math.min(1, f)) * 100) / 100; else if (old && old.fx != null) rec.fx = old.fx;   // 🔊 an-2
  if (acc != null) rec.acc = /^en-(US|GB|AU)$/.test(String(acc)) ? String(acc) : ''; else if (old && old.acc != null) rec.acc = old.acc;   // 🗣️ an-4
  saveSetting_('Music_' + name, JSON.stringify(rec));
  return { ok: true };
}

function saveMusicPicks(name, json) {   // 🎊 24y-c: per-player music picks → Settings MusicPicks_<Name> {days: {on, dress, at}, …}; newest wins per part (24y-d adds its tune / style picks)
  name = String(name || '').slice(0, 40);
  if (!name) return { ok: false };
  let inc = null; try { inc = JSON.parse(String(json || '')); } catch (e) {}
  if (!inc || typeof inc !== 'object') return { ok: false };
  let cur = {}; try { cur = JSON.parse(getSettings_()['MusicPicks_' + name] || '{}') || {}; } catch (e) { cur = {}; }
  if (typeof cur !== 'object' || Array.isArray(cur)) cur = {};
  let changed = false;
  Object.keys(inc).slice(0, 20).forEach(k => {
    if (!/^[a-z][a-z0-9_]{0,23}$/i.test(k)) return;
    let v = inc[k]; if (!v || typeof v !== 'object' || Array.isArray(v)) return;
    const at = Number(v.at) || Date.now();
    if (k === 'days') v = { on: v.on !== false && v.on !== 'false', dress: v.dress === 'full' ? 'full' : 'touch', at: at };
    else if (/^g_/.test(k)) {   // 🎵 24y-d: one game's 🎶 tune ('own' · 'shuffle' · 0–2, home 0–3) + 🎨 style (a world key or '')
      const home = k === 'g_home', t = v.t === 'shuffle' && !home ? 'shuffle' : (/^[0-3]$/.test(String(v.t)) && (home || String(v.t) !== '3') ? Number(v.t) : 'own');
      v = { t: t, s: /^[a-z]{2,12}$/.test(String(v.s || '')) ? String(v.s) : '', at: at };
    }
    if (cur[k] && Number(cur[k].at) > at) return;
    cur[k] = v; changed = true;
  });
  const out = JSON.stringify(cur);
  if (out.length > 6000) return { ok: false, why: 'too big' };   // 🎵 24y-d: ~40 games' picks + days
  if (changed) saveSetting_('MusicPicks_' + name, out);
  return changed ? { ok: true } : { ok: true, kept: 'newer' };
}

// 📔 pk-7e4 Pokadif Guest book: Settings PkGuests_<Name> = {'c:mangobble': [times met, place, tricks seen, minute first met], …}.
// The page sends only the NEW finds with a level result; they are added here (checked, never replaced), so two devices can't wipe each other.
function pkGuestsSave_(name, inc) {
  if (!inc || typeof inc !== 'object' || Array.isArray(inc)) return;
  let cur = {}; try { cur = JSON.parse(getSettings_()['PkGuests_' + name] || '{}') || {}; } catch (e) { cur = {}; }
  if (typeof cur !== 'object' || Array.isArray(cur)) cur = {};
  const now = Math.floor(Date.now() / 60000); let changed = false;
  Object.keys(inc).slice(0, 60).forEach(k => {
    const v = inc[k]; if (!/^(c:[a-z0-9_-]{2,24}|g:[a-z0-9-]{2,24}|l:(wood|silver|gold):[0-4])$/.test(k) || !Array.isArray(v)) return;
    const n = Math.max(0, Math.min(99, Math.floor(Number(v[0])) || 0)); if (!n) return;
    const place = /^[a-z_]{2,16}$/.test(String(v[1])) ? String(v[1]) : '', at = Number(v[3]) > 0 && Number(v[3]) <= now + 1 ? Math.floor(Number(v[3])) : now;
    const old = Array.isArray(cur[k]) ? cur[k] : null, first = old && Number(old[3]) <= at ? old : [0, place, '', at];
    const tricks = Array.from(new Set((old ? String(old[2] || '') : '') + String(v[2] || '').replace(/[^a-z]/g, '').slice(0, 12))).join('');
    cur[k] = [Math.min(9999, (old ? Number(old[0]) || 0 : 0) + n), first[1], tricks, first[3]]; changed = true;
  });
  const out = JSON.stringify(cur); if (changed && out.length <= 12000) saveSetting_('PkGuests_' + name, out);
}

// 🏰⚔️ AvataRealm (ar-r1c-b): a player's setup picks + 🎖️ formation = Settings `AvaRealm_<Name>` (player-based, follows them to every
// device). Checked here (only known keys, numbers clamped) and the NEWEST `at` wins, so a late answer or an offline replay never
// overwrites a newer choice (✨ wd-1 save pattern). The page also keeps a copy on the device and reads whichever is newer.
const AVAREALM_ROLES_ = ['foot', 'spear', 'hero', 'healer', 'saint', 'tamer', 'archer', 'mage', 'siege', 'rider', 'flyer', 'spy'];
function cleanAvaRealm_(p) {
  p = p && typeof p === 'object' ? p : {};
  const n = (v, lo, hi, d) => { v = Math.floor(Number(v)); return isNaN(v) ? d : Math.max(lo, Math.min(hi, v)); };
  const one = (v, list, d) => list.indexOf(v) >= 0 ? v : d;
  const form = {};
  AVAREALM_ROLES_.forEach(r => { const L = Number((p.form || {})[r]); if (L >= 1 && L <= 5) form[r] = Math.floor(L); });
  return { mode: one(p.mode, ['skirmish'], 'skirmish'), size: one(p.size, ['lvl', 'S', 'M', 'L'], 'lvl'), lv: n(p.lv, 0, 5, 0),
    side: one(p.side, ['raptor', 'bolt', 'kitchen', 'horde'], 'raptor'), rival: one(p.rival, ['auto', 'rand', 'raptor', 'bolt', 'kitchen', 'horde'], 'auto'), bots: n(p.bots, 1, 5, 1), speed: n(p.speed, 0, 2, 1), zoom: one(p.zoom, ['near', 'far'], 'near'), turn: n(p.turn, -1, 1, -1),
    form: form, slot: n(p.slot, 1, 3, 1), at: Number(p.at) > 0 ? Number(p.at) : Date.now() };
}
function saveAvaRealm(name, json) {
  name = String(name || '').slice(0, 40);
  try { checkPlayer_(name); } catch (e) { return { ok: false }; }
  let p = null; try { p = typeof json === 'string' ? JSON.parse(String(json).slice(0, 4000)) : json; } catch (e) { return { ok: false }; }
  const rec = cleanAvaRealm_(p), key = 'AvaRealm_' + name;
  let old = null; try { old = JSON.parse(getSettings_()[key] || 'null'); } catch (e) {}
  if (old && Number(old.at) > rec.at) return { ok: true, kept: 'newer', pick: old };
  saveSetting_(key, JSON.stringify(rec));
  return { ok: true, pick: rec };
}

// 🎨 Gearide workshop (ff-d10): how each ride of a player looks = Settings `GearideLooks_<Name>` {dragon, trike, dillo, worm, unicorn, kitsune, phoenix, undine: 'eight small numbers', at}. Looks only; the newest save wins.
function saveGearideLooks(name, json) {
  name = String(name || '').slice(0, 40);
  try { checkPlayer_(name); } catch (e) { return { ok: false }; }
  let p = null; try { p = JSON.parse(String(json).slice(0, 600)); } catch (e) { return { ok: false }; }
  if (!p || typeof p !== 'object') return { ok: false };
  const rec = { at: Number(p.at) > 0 ? Number(p.at) : Date.now() }, key = 'GearideLooks_' + name;
  ['dragon', 'trike', 'dillo', 'worm', 'unicorn', 'kitsune', 'phoenix', 'undine'].forEach(r => { if (/^\d(\.\d){7}$/.test(String(p[r] || ''))) rec[r] = String(p[r]); });
  let old = null; try { old = JSON.parse(getSettings_()[key] || 'null'); } catch (e) {}
  if (old && Number(old.at) > rec.at) return { ok: true, kept: 'newer' };
  saveSetting_(key, JSON.stringify(rec));
  return { ok: true };
}

// 🏆 Gearide House Cup (ff-d14): Settings `GearideCup_<Name>` {at, wk: the Monday of the week, g: cogs, n: Cups ridden, w: Cups won ever, h: house, c: the Cup that is going on}. The newest save wins.
function saveGearideCup(name, json) {
  name = String(name || '').slice(0, 40);
  try { checkPlayer_(name); } catch (e) { return { ok: false }; }
  let p = null; try { p = JSON.parse(String(json).slice(0, 1600)); } catch (e) { return { ok: false }; }
  if (!p || typeof p !== 'object') return { ok: false };
  const H = ['albahorn', 'vulpemist', 'igniswing', 'undatide'], int = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(v) || 0))), key = 'GearideCup_' + name;
  const rec = { at: Number(p.at) > 0 ? Number(p.at) : Date.now(), wk: /^\d{4}-\d\d-\d\d$/.test(String(p.wk)) ? String(p.wk) : '', g: int(p.g, 0, 999), n: int(p.n, 0, 999), w: int(p.w, 0, 9999), h: H.indexOf(p.h) >= 0 ? p.h : '', c: null, f: null };
  const cup = c => c && Array.isArray(c.o) && c.o.length === 4 && H.every(k => c.o.indexOf(k) >= 0) && c.h === c.o[0] && Array.isArray(c.r) && c.r.length <= 4 ? { v: 1, h: c.h, o: c.o.slice(), s: int(c.s, 1, 1e9), l: int(c.l, 0, 5), r: c.r.map(m => [0, 1, 2, 3, 4].map(i => i < 4 ? int(m && m[i], 0, 999) : int(m && m[i], -1, 1))) } : null;
  rec.c = cup(p.c); rec.f = cup(p.f);   // f = a Cup with friends, kept by the kid who opened it (ff-d15)
  let old = null; try { old = JSON.parse(getSettings_()[key] || 'null'); } catch (e) {}
  if (old && Number(old.at) > rec.at) return { ok: true, kept: 'newer' };
  saveSetting_(key, JSON.stringify(rec));
  return { ok: true };
}

function saveFavorites(name, ids, stamp) {
  if (!name) throw new Error('Pick a player first.');
  try { ensureBuiltInGames_(); } catch (e) {}   // ❤️ gr-13b: a 📲 offline-app save is replayed here — the Games tab may still miss a new built-in game (🧳 Avateer: no online Gameroom had added its row yet → its heart was dropped every time)
  const live = getGames().map(g => g.GameID).concat(BUILT_IN_GAMES.map(g => g.GameID));
  const clean = (Array.isArray(ids) ? ids : []).map(String).filter((id, i, a) => live.indexOf(id) !== -1 && a.indexOf(id) === i).slice(0, 200);   // ❤️ gr-13: was 30 — with 42 games the newest hearts (🧳 Avateer · 🌍 AvataRealm) were cut off; the live list is the real limit
  // 🎴 gr-2b: a save carries {dev, at} (device id + tap time). From the SAME device an older save never overwrites a newer one
  // (a late answer / a ✨ wd-1 resend); other devices go by arrival (their clocks can't be compared). Old callers: no stamp → saved.
  const dev = stamp && stamp.dev ? String(stamp.dev).slice(0, 40) : '', at = stamp ? Number(stamp.at) || 0 : 0;
  const lock = LockService.getScriptLock();
  try { lock.waitLock(10000); } catch (e) { /* save anyway */ }
  try {
    if (dev && at) {
      const s = getSettings_(); let last = null;
      try { last = JSON.parse(s['FavAt_' + name] || 'null'); } catch (e) { last = null; }
      if (last && last.dev === dev && Number(last.at) > at) return { favorites: favoritesFor_(name, s), kept: 'newer' };
    }
    saveSetting_('Fav_' + name, JSON.stringify(clean));
    if (dev && at) saveSetting_('FavAt_' + name, JSON.stringify({ dev: dev, at: at }));
    return { favorites: clean };
  } finally { try { lock.releaseLock(); } catch (e) {} }
}
function favoritesFor_(name, settings) { try { const v = JSON.parse((settings || getSettings_())['Fav_' + name] || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }

// Screen-time allowance in minutes for a player's age bracket, e.g. '6-7'.
// Falls back to a sane default if the bracket is missing/unrecognized so a
// player with no Age set (or a Settings row someone deleted) still gets a
// working timer instead of an instant lock.
const SCREEN_TIME_DEFAULT_MIN = 20;
function getScreenTimeMinutesForAge(age) {
  const settings = getSettings_();
  const key = 'ScreenTime_' + (age || '');
  const val = settings[key];
  const minutes = Number(val);
  return (val && !isNaN(minutes) && minutes > 0) ? minutes : SCREEN_TIME_DEFAULT_MIN;
}

// PIN is stored in plain text in the Settings tab — this is a family-tablet
// speed bump for curious kids, not real access control, so that's fine here.
function verifyAdminPin(pin) {
  const saved = String(getSettings_().AdminPIN || ''), code = String(pin || ''); if (!saved) return !code;
  if (!code) return false; triesStop_('admin'); const ok = saved === code;   // ⏳ pin-2: five wrong tries = five minutes' wait
  if (ok) triesClear_('admin'); else triesWrong_('admin', code); return ok;
}

function setAdminPin(newPin, oldPin) {   // 🔒 ui-chat2: changing it needs the PIN it has now
  if (String(getSettings_().AdminPIN || '') && !verifyAdminPin(oldPin)) throw new Error('Wrong Admin PIN.');
  const digits = String(newPin || '');
  if (!/^\d{4,8}$/.test(digits)) {
    throw new Error('PIN must be 4 to 8 digits.');
  }
  return saveSetting_('AdminPIN', digits);
}

// The Progress tab is read once per request (memo cleared whenever progress is saved).
let PROGRESS_MEMO_ = null;
function progressValues_() {
  if (PROGRESS_MEMO_ && PROGRESS_MEMO_.ss === ss_()) return PROGRESS_MEMO_.values;
  const values = ss_().getSheetByName('Progress').getDataRange().getValues();
  PROGRESS_MEMO_ = { ss: ss_(), values: values };
  return values;
}
function progressRows_() { const v = progressValues_(); return rowsToObjects_(v[0], v.slice(1)); }
function getProgress(name, gameId) {
  const values = progressValues_().slice();
  const headers = values.shift();
  const rows = values.filter(row => row[0] === name && row[1] === gameId);
  return rowsToObjects_(headers, rows);
}

function saveProgress(name, gameId, seriesId, unlockedLevel, tokens) {
  PROGRESS_MEMO_ = null;
  const ss = ss_();
  const sh = ss.getSheetByName('Progress');
  const values = sh.getDataRange().getValues();
  let rowIndex = -1;
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === name && values[i][1] === gameId && values[i][2] === seriesId) {
      rowIndex = i + 1; // 1-indexed sheet row
      break;
    }
  }
  const tokensStr = Array.isArray(tokens) ? tokens.join(', ') : tokens;
  if (rowIndex > 0) {
    sh.getRange(rowIndex, 4, 1, 3).setValues([[unlockedLevel, tokensStr, new Date()]]);
  } else {
    sh.appendRow([name, gameId, seriesId, unlockedLevel, tokensStr, new Date()]);
  }
  if (typeof dashTouch_ === 'function') dashTouch_();   // 🔁 db-1: open Dashboards show it by themselves
  return { ok: true };
}

/* ============ ACHIEVEMENTS / LEADERBOARD ============ */
// Every active player's tokens across every game, ranked highest-first.
// Used by the dashboard's podium (top 3) and the Achievement Archive page
// (full ranked list with a per-game badge breakdown).
function getLeaderboard() {
  const ss = ss_();

  const progressSh = ss.getSheetByName('Progress');
  const pValues = progressSh.getDataRange().getValues();
  const pHeaders = pValues.shift();
  const progressRows = rowsToObjects_(pHeaders, pValues);

  const gamesById = {};
  getGames().forEach(g => { gamesById[g.GameID] = g.GameName; });

  const players = listProfilesFull().filter(p => p.Active === true || p.Active === 'TRUE');

  const leaderboard = players.map(p => {
    const rows = progressRows.filter(r => r.Name === p.Name);
    const gamesPlayed = {};
    let tokenCount = 0;
    rows.forEach(r => {
      const toks = String(r.Tokens || '').split(',').map(t => t.trim()).filter(Boolean);
      if (toks.length === 0) return;
      tokenCount += toks.length;
      const gameName = gamesById[r.GameID] || r.GameID;
      if (!gamesPlayed[gameName]) gamesPlayed[gameName] = [];
      gamesPlayed[gameName] = gamesPlayed[gameName].concat(toks);
    });
    return {
      name: p.Name,
      age: p.Age || '',
      tokenCount: tokenCount,
      gamesPlayed: Object.keys(gamesPlayed).map(gameName => ({ gameName: gameName, tokens: gamesPlayed[gameName] })),
    };
  });

  leaderboard.sort((a, b) => b.tokenCount - a.tokenCount);
  return leaderboard;
}

/* ============ PAGE BOOT CALLS (one round trip per page) ============ */
// Each page used to make 2-3 separate server calls on load (the Gameroom
// even made them one after another). These bundle everything a page needs
// for its first screen into ONE call that opens the spreadsheet once.
function activePlayers_(players) {
  return players.filter(p => p.Active === true || p.Active === 'TRUE' || p.Active === '' || p.Active === undefined);
}

function getDashboardData() {
  const out = {
    v: typeof dashV_ === 'function' ? dashV_() : null,   // 🔁 db-1: read before the Sheets, so a save in between is noticed
    players: activePlayers_(listProfilesFull()),
    leaderboard: getLeaderboard(),
    mazeRecords: recordsFor_('maze', activePlayers_(listProfilesFull())),
    recent: recentWithNames_(activePlayers_(listProfilesFull()), 6),
    titles: titlesData_(activePlayers_(listProfilesFull())),
    news: safeNews_(activePlayers_(listProfilesFull())),
    seen: safeSeen_(activePlayers_(listProfilesFull())),
    eyes: safeEyes_(activePlayers_(listProfilesFull())),
    gridDaily: safeGridDaily_(activePlayers_(listProfilesFull())),   // 🎴 gr-30: 📡 Gridrone Daily signal telegram card (family-wide; the card picks `me`)
    geDaily: safeGlobeDaily_(activePlayers_(listProfilesFull())),   // 🌋 ge-r14: 🌟 today's Daily place family line (nothing while the game is hidden)
    wisDaily: safeWisDaily_(),   // 🃏 Dashboard: 📅 today's WisDeck daily-deck family board   // 👀🧠 Dashboard: 🎯 today's family number board + 🏅 brain levels
    modes: modesData_(activePlayers_(listProfilesFull())),   // ✨ modes-2: 🎯 Try a mode cards (which modes each player has tried)
    houses: typeof safeHousePoints_ === 'function' ? safeHousePoints_(activePlayers_(listProfilesFull())) : {},   // 🏠 fh-2: points + stars each player brings to their house
    settings: publicSettings_(getSettings_()),
  };
  out.events = typeof safeEvents_ === 'function' ? safeEvents_(out.players, out.settings) : null;   // 🎪 b5a: today's special day + STEAM week + family goals (Events.gs) — reuses the payload's settings + Scores memo = 0 extra reads
  out.rev = typeof DEPLOY_REV_ !== 'undefined' ? DEPLOY_REV_ : null;   // 🏷️ gr-23: {rev, at} written by tools/deploy.mjs into Rev.gs (deploy copy only)
  return out;
}

/* ============ 👋 WHO PLAYED LAST (Dashboard order) ============ */
// Settings `LastSeen` = {name: ms} — set when a player opens the Gameroom (at most one write per player per 10 minutes).
// The Dashboard sorts players by the newer of that and their last Scores row.
function touchSeen_(name) {
  const st = getSettings_(), map = jsonSetting_(st, 'LastSeen', {}), now = Date.now();
  if (map && typeof map === 'object' && map[name] && now - Number(map[name]) < 10 * 60000) return;
  const m = (map && typeof map === 'object') ? map : {};
  m[name] = now;
  saveSetting_('LastSeen', JSON.stringify(m));
}
function safeSeen_(players) {
  try {
    const map = jsonSetting_(getSettings_(), 'LastSeen', {}) || {}, out = {};
    players.forEach(p => { out[p.Name] = Number(map[p.Name]) || 0; });
    scoreRows_().forEach(r => { if (out[r.name] !== undefined) { const t = newsDate_(r.date); if (t > out[r.name]) out[r.name] = t; } });
    return out;
  } catch (e) { return {}; }
}

/* ============ ✨ MODE SPOTLIGHT (plan modes-1) ============ */
// 📏 s1: MODES_ → GameData.gs (moved word for word with its comment).
const MODES_NEW_DAYS_ = 7;
// 📏 s1: MODE_GROUPS_ → GameData.gs (moved word for word with its comment).
// {k, icon, en, th, n (box order), i (place in the box)} or null
function modeGroupOf_(m) {
  const gs = MODE_GROUPS_[m.game] || [];
  for (let n = 0; n < gs.length; n++) { const i = gs[n].modes.indexOf(m.id); if (i >= 0) return { k: gs[n].k, icon: gs[n].icon, en: gs[n].en, th: gs[n].th, n: n, i: i }; }
  return null;
}
function modeOpen_(m) { const g = BUILT_IN_GAMES.find(x => x.GameID === m.game); return !g || g.Status !== 'Soon'; }   // 🌋 ge-r14: a hidden (Soon) game may have its rows ready, nobody sees them before it opens
function modeKey_(m) { return m.game + ':' + m.id; }
function modeLink_(m) { return m.route + '&mode=' + m.id; }
function modeGameName_(id) { const g = BUILT_IN_GAMES.find(x => x.GameID === id); return g ? g.GameName : id; }
function modePublic_(m) { return { game: m.game, gname: modeGameName_(m.game), id: m.id, key: modeKey_(m), name: m.name, icon: m.icon, pitch: m.pitch, route: m.route, link: modeLink_(m), added: m.added || '', group: modeGroupOf_(m) }; }   // 🗂️ mg-1 group
// Which modes each player has played: {name: {'game:id': true}} — Scores, Feats and Settings are read once (memos).
function modesTriedAll_(names, st) {
  st = st || getSettings_();
  const out = {}, want = {}, boards = {}, feats = {};
  names.forEach(n => { out[n] = {}; want[n] = true; });
  MODES_.forEach(m => {
    const t = m.tried || {};
    if (t.board) (boards[t.board] = boards[t.board] || []).push(m);
    (t.feat || []).forEach(f => { const k = f[0] + '|' + f[1]; (feats[k] = feats[k] || []).push(m); });
  });
  // a Scores row counts when the mode has no theme rule, or the row's Theme starts with / contains the mode's text
  scoreRows_().forEach(r => { if (!want[r.name] || !boards[r.game]) return; const th = String(r.theme || '');
    boards[r.game].forEach(m => { const t = m.tried; if ((t.themeStart && th.indexOf(t.themeStart) !== 0) || (t.theme && th.indexOf(t.theme) < 0)) return; out[r.name][modeKey_(m)] = true; }); });
  featRows_().forEach(r => { const ms = want[r.name] && feats[r.game + '|' + r.stat]; if (ms && r.value > 0) ms.forEach(m => { out[r.name][modeKey_(m)] = true; }); });
  names.forEach(n => {
    MODES_.forEach(m => { if (m.tried && m.tried.setting && String(st[m.tried.setting + n] || '').length > 2) out[n][modeKey_(m)] = true; });
    const led = jsonSetting_(st, 'ModesTried_' + n, []);
    if (Array.isArray(led)) led.forEach(k => { if (typeof k === 'string') out[n][k] = true; });
  });
  return out;
}
// Modes this player hasn't tried yet (newest first, then list order).
function getModesFor_(name, st) {
  const tried = (modesTriedAll_([name], st)[name]) || {};
  return MODES_.filter(m => modeOpen_(m) && !tried[modeKey_(m)]).map(modePublic_)
    .sort((a, b) => String(b.added).localeCompare(String(a.added)));
}
// In-game ✨ Also try banner: this game's modes with a tried flag for the player.
function getModesFor(name, game) {
  const tried = name ? ((modesTriedAll_([name])[name]) || {}) : {};
  return MODES_.filter(m => !game || m.game === game).map(m => Object.assign(modePublic_(m), { tried: !!tried[modeKey_(m)] }));
}
// The game says "this player started mode X" → ledger (one write the first time only).
function markModeTried(name, game, id) {
  const m = MODES_.find(x => x.game === game && x.id === id);
  if (!name || !m) return { ok: false };
  if (!listProfilesFull().some(p => p.Name === name)) return { ok: false };
  const st = getSettings_(), led = jsonSetting_(st, 'ModesTried_' + name, []), list = Array.isArray(led) ? led.filter(k => typeof k === 'string') : [], k = modeKey_(m);
  if (list.indexOf(k) >= 0) return { ok: true, already: true };
  list.push(k);
  saveSetting_('ModesTried_' + name, JSON.stringify(list.slice(-200)));
  return { ok: true };
}
// Dashboard / Gameroom payload: the list + which modes each player has tried (keys only).
function modesData_(players) {
  try {
    const names = players.map(p => p.Name), tried = modesTriedAll_(names), out = {};
    names.forEach(n => { out[n] = Object.keys(tried[n] || {}); });
    return { list: MODES_.filter(modeOpen_).map(modePublic_), tried: out, newDays: MODES_NEW_DAYS_ };
  } catch (e) { return { list: [], tried: {}, newDays: MODES_NEW_DAYS_ }; }
}
/* ============ ✨ END MODE SPOTLIGHT ============ */

/* ============ 📣 DASHBOARD NEWS ============ */
// New games (first 14 days), 🌋 Extreme / 💀 Hardcore family records set in the last 7 days, games nobody has tried yet,
// 🏁 milestones, ⚔️ close calls / 🚦 jams at the top, 📬 mail waiting and 🎂 birthdays (Settings Birthday_<Name> = 'MM-DD').
const NEW_GAMES_ = [['nurterrace', '2027-01-03', 'Hatch an egg, care for your own pet and watch it glow in the garden at night!'], ['gearide', '2027-01-01', 'Ride a clockwork dragon, mix things in its belly and fling them at your rivals!'], ['blasoff-3d', '2026-12-25', 'Football in 3D: a slow-time penalty shootout and Street one against one!'], ['pyradive-3d', '2026-12-25', 'Beach volleyball in 3D: slow time, trick spikes and perfect blocks!'], ['stellore', '2026-12-25', 'Fuse space rocks into worlds and stars, and light the way home for the little ones!'], ['globearth', '2026-12-25', 'Wake up the clay Earth: push mountains up, ride a raindrop, find real places!'], ['blockdrop-3d', '2026-12-23', 'Drive the night crane, stack lava blocks and let the lava flow out!'], ['creatursue', '2026-12-23', 'Walk into the rainforest, snap wild animals and fill your field book!'], ['pultrick', '2026-12-23', 'Build a pulley rig and lift the giant load with the lightest pull!'], ['numbrew', '2026-12-23', 'Mix four brews into one perfect 24!'], ['glowkeep', '2026-12-19', 'Build the road, keep the lantern glowing!'], ['nogshot-3d', '2026-12-19', '🪵 Walk Nog\'s 3D Club House and pack your bag!'], ['stackit-3d', '2026-12-19', '📦 Stack Grandpa Bo\'s things and climb out of his flooding 3D workshop!'], ['pinball-3d', '2026-12-19', '🎯 Grandma Pell\'s 3D pinball machines — flip, climb, find the babies!'], ['gridrone', '2026-12-11', 'Fly, spot it, radio its spot — fill the map!'], ['typonster', '2026-12-11', 'Feed Qwerty the right letters — every key lays one more rail!'], ['sortopus', '2026-12-11', 'Help Sortopus put everything where it belongs!'], ['taglight', '2026-12-05', 'Tag them with light, then glow back home!'], ['nogshot', '2026-12-05', 'Swing, roll and sink it in the cup!'], ['flingdom', '2026-12-04', 'Fling it far, land it true!'], ['paintpult-book', '2026-12-04', '📖 NEW Paint Puzzle Book — 72 puzzles, 🦜 Splotch teaches a trick on every page!'], ['dashboree', '2026-12-04', 'Run every station, win the party!'], ['imaword-b6', '2026-12-04', '🎓 89 NEW grown-up puzzles for 🔥 Extreme + 💀 Hardcore — 🎭 trick words too!'], ['imaword-b5', '2026-12-04', '🧩 NEW Triple Plus — 3 pictures make 1 word, your avatar claps twice!'], ['imaword-b4', '2026-12-04', '🎞️ NEW 6 Pics 1 Word — 52 puzzles for 🔥 Extreme + 💀 Hardcore!'], ['imaword-b3', '2026-12-04', '🐣 34 new kid puzzles — 🍎 APPLE JUICE · 🐟 FISH BALL · ✈️ AIRPLANE!'], ['boxstery', '2026-12-04', 'Turn the box, find the locks, open them in order!'], ['imaword-b2', '2026-12-04', '🎓 207 new grown-up puzzles — 🔥 Extreme · 💀 Hardcore · 🎭 trick words!'], ['paintpult', '2026-11-29', 'Splat the hidden fort!'], ['crackaword', '2026-11-29', 'Find the secret word and open the vault!'], ['imaword', '2026-11-29', 'Clap 2 pictures into 1 word!'], ['spellspin', '2026-11-29', 'Swipe the letters to fill the words!'], ['closecret', '2026-11-29', 'Guess any word — get warmer, find the secret!'], ['gopalm', '2026-11-29', 'Surround stones to win land!'], ['avateer', '2026-11-27', 'Travel Elephant Jungle with Pudding!'], ['avatarealm', '2026-11-20', 'Build a town, train Minivatars, win!'], ['sciencetory', '2026-11-14', 'A science lab for the things you made!'], ['pokadif', '2026-11-14', 'Poke the difference — be a little detective!'], ['blasoff', '2026-11-14', 'Soccer with your avatar — blast it in!'], ['pyraspike', '2026-11-14', 'Drive · Dink · Dunk — volleyball with a flame!'], ['tdstories', '2026-11-14', 'Story books: defend the tower!'], ['artifactory', '2026-11-08', 'Make it yourself — real tools, real lessons!'], ['georead', '2026-11-08', 'Hear the letters, bump them into words!'], ['geoscout', '2026-11-08', 'Numbers you can touch!'], ['beat-piano', '2026-11-08', '🎹 Piano + 🥁 Drums + 🎸 Band — new ways to play!'], ['wisdeck', '2026-11-08', 'Learn, quiz, collect!'], ['eyes-brain', '2026-11-07', 'Remember the number!'], ['polyplot', '2026-11-07', 'Close shapes, catch creatures!'], ['soul-bopper', '2026-11-07', 'Bomber maze + ghosts!'], ['snakeast', '2026-11-07', 'Ride your snake!'], ['alignext', '2026-11-07', 'Line them up!'], ['brawl-buddies', '2026-11-07', 'Cartoon bonk battle!'], ['pose-party', '2026-11-07', 'Strike a pose!'], ['sla-brall', '2026-11-06', '5 racket sports!'], ['beat-corner', '2026-11-04', 'Hit the beat!'], ['sweet-swap', '2026-11-03', 'Swap to match 3'], ['word-board', '2026-11-03', 'Crossword words'], ['number-board', '2026-11-03', 'Crossword math']];
const SIDE_BOARDS_ = { blasoff3d: { GameName: 'BlasOff 3D', Icon: '⚽', PageRoute: 'blasoff3d' }, pinball3d: { GameName: 'Pinball 3D', Icon: '🎯', PageRoute: 'pinball3d' }, 'pinball3d-duo': { GameName: 'Pinball 3D — 👥 Two Shores', Icon: '🐋', PageRoute: 'pinball3d' }, maze3d: { GameName: 'Maze 3D', Icon: '🧭', PageRoute: 'maze3d' }, 'stacking-sim3d': { GameName: 'Stack It 3D', Icon: '📦', PageRoute: 'stackit3d' }, 'block-drop3d': { GameName: 'Block Drop 3D', Icon: '🧱', PageRoute: 'blockdrop3d' }, pyradive3d: { GameName: 'PyraDive 3D', Icon: '🔥', PageRoute: 'pyradive3d' }, 'pyradive3d-takraw': { GameName: 'PyraDive 3D — 🦶 Takraw', Icon: '🏮', PageRoute: 'pyradive3d' } };   // boards that are a side of another game (not on the Games tab)
const NEWS_ALIAS_ = { 'blasoff-3d': { id: 'blasoff', name: 'BlasOff 3D', icon: '⚽', route: 'blasoff3d' }, 'pyradive-3d': { id: 'pyraspike', name: 'PyraDive 3D', icon: '🔥', route: 'pyradive3d' }, 'blockdrop-3d': { id: 'block-drop', name: 'Block Drop 3D', icon: '🧱', route: 'blockdrop3d' }, 'pinball-3d': { id: 'pinball', name: 'Pinball 3D', icon: '🎯', route: 'pinball3d' }, 'stackit-3d': { id: 'stacking-sim', name: 'Stack It 3D', icon: '📦', route: 'stackit3d' }, 'nogshot-3d': { id: 'nogshot', name: 'Nogshot — 🪵 3D Club House', icon: '⛳', route: 'nogshot' }, 'paintpult-book': { id: 'paintpult', name: 'Paintpult — 📖 Puzzle Book', icon: '📖', route: 'paintpult&mode=book' }, 'beat-piano': { id: 'beat-corner', name: 'BeatCorner 🎹 Piano + 🥁 Drums', icon: '🎹', route: 'beatcorner&game=piano' }, 'imaword-b2': { id: 'imaword', name: 'ImaWord — 🆕 207 new puzzles', icon: '🖼️', route: 'imaword' }, 'imaword-b3': { id: 'imaword', name: 'ImaWord — 🆕 34 kid puzzles', icon: '🖼️', route: 'imaword' }, 'imaword-b4': { id: 'imaword', name: 'ImaWord — 🎞️ NEW 6 Pics 1 Word', icon: '🎞️', route: 'imaword' }, 'imaword-b5': { id: 'imaword', name: 'ImaWord — 🧩 NEW Triple Plus', icon: '🧩', route: 'imaword' }, 'imaword-b6': { id: 'imaword', name: 'ImaWord — 🎓 89 grown-up puzzles', icon: '🎓', route: 'imaword' } };   // 🖼️ iw-r6b batch 2 · iw-r8b batch 3   // news ids that are a new way to play inside an existing game (plan 11-bc)
function gameNewOrder_() { const seen = {}, out = []; NEW_GAMES_.forEach(x => { if (NEWS_ALIAS_[x[0]] || seen[x[0]]) return; seen[x[0]] = 1; out.push(x[0]); }); return out; }   // 🆕 gro-1: Gameroom newest first
function safeNews_(players) { try { return newsFor_(players, new Date()); } catch (e) { return []; } }
function rowBetter_(byScore) {
  return (a, b) => {
    if (byScore) { if (a.score !== b.score) return a.score > b.score; }
    else if (a.stars !== b.stars && !(a.timeSec && b.timeSec)) return a.stars > b.stars;
    if (a.timeSec && b.timeSec && a.timeSec !== b.timeSec) return a.timeSec < b.timeSec;
    if (a.timeSec !== b.timeSec) return !!a.timeSec;
    return a.stars > b.stars;
  };
}
function newsDate_(s) { const m = String(s || '').match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)).getTime() : 0; }
function newsFor_(players, now) {
  const day = 86400000, t = now.getTime(), info = {}, names = {}, out = [];
  BUILT_IN_GAMES.forEach(g => { info[g.GameID] = g; });
  Object.keys(SIDE_BOARDS_).forEach(id => { if (!info[id]) info[id] = SIDE_BOARDS_[id]; });   // 🧊 c3-pb7c: a record on a 3D side says its real name, not its id
  try { getGames().forEach(g => { if (info[g.GameID]) info[g.GameID] = Object.assign({}, info[g.GameID], { GameName: g.GameName || info[g.GameID].GameName, Status: g.Status || info[g.GameID].Status }); }); } catch (e) {}
  players.forEach(p => { names[p.Name] = true; });
  NEW_GAMES_.forEach(([id, d, tag]) => { const al = NEWS_ALIAS_[id], g = al ? Object.assign({}, info[al.id] || { Status: 'Live' }, { GameName: al.name, Icon: al.icon, PageRoute: al.route }) : info[id], age = (t - newsDate_(d)) / day; if (g && (g.Status || 'Live') === 'Live' && age >= -1 && age < 7) out.push({ kind: 'new', id: id, name: g.GameName, icon: g.Icon, route: g.PageRoute, tag: tag || '', at: d }); });
  const rows = scoreRows_().filter(r => names[r.name]), recs = [];
  RECORD_GAMES.forEach(gid => {
    const g = info[gid] || {}, mine = rows.filter(r => r.game === gid), better = rowBetter_(mine.some(r => r.score > 0));
    [4, 5].forEach(lvl => {
      const rs = mine.filter(r => r.level === lvl); if (!rs.length) return;
      const top = rs.reduce((a, b) => better(b, a) ? b : a), when = newsDate_(top.date);
      if (!when || t - when > 7 * day) return;
      const before = rs.slice(0, rs.indexOf(top)), prev = before.length ? before.reduce((a, b) => better(b, a) ? b : a) : null;
      recs.push({ kind: 'record', id: gid, name: g.GameName || gid, icon: g.Icon || '🏆', route: g.PageRoute || '', player: top.name, level: lvl, score: top.score, timeSec: top.timeSec, stars: top.stars, byScore: top.score > 0,
        prev: prev ? { name: prev.name, score: prev.score, timeSec: prev.timeSec } : null, at: top.date, when: when });
    });
  });
  recs.sort((a, b) => b.when - a.when).slice(0, 5).forEach(r => { delete r.when; out.push(r); });
  const played = {}; rows.forEach(r => { played[r.game] = true; });
  RECORD_GAMES.filter(id => !played[id] && info[id] && info[id].Status === 'Live').slice(0, 2).forEach(id => out.push({ kind: 'try', id: id, name: info[id].GameName, icon: info[id].Icon, route: info[id].PageRoute }));
  milestoneNews_(rows, info, t).forEach(n => out.push(n));
  raceNews_(players, info).forEach(n => out.push(n));
  const st = getSettings_();
  players.forEach(p => {
    const gl = jsonSetting_(st, 'Gifts_' + p.Name, []), mail = Array.isArray(gl) ? gl.filter(g => g && !g.opened).length : 0;
    if (mail) out.push({ kind: 'mail', player: p.Name, count: mail });
    const days = birthdayIn_(st['Birthday_' + p.Name], now);
    if (days >= 0 && days <= 7) out.push({ kind: 'birthday', player: p.Name, days: days, date: String(st['Birthday_' + p.Name]) });
  });
  const fc = jsonSetting_(st, 'FamilyCup', null), fcAt = fc && fc.at ? Date.parse(fc.at) : NaN;   // 👑 bo-10b Family cup 🏆 for a day
  if (fc && names[fc.captain] && t - fcAt >= -60000 && t - fcAt < day) out.push({ kind: 'trophy', id: 'blasoff', route: 'blasoff', name: 'BlasOff', icon: '👑', player: fc.captain, by: fc.by, team: fc.team, level: fc.level, at: fc.at });
  comicNews_().forEach(n => out.push(n));   // 🏅 ck-1b Comic of the day
  return out;
}
// 🏁 Milestones: who just reached the 💀 Hardcore finish line (first clear in the last 14 days),
// and who is close (Hard / 🌋 Extreme played in the last 7 days). step = levels reached, 1–6.
function milestoneNews_(rows, info, t) {
  const day = 86400000, best = {}, done = [], near = [];
  rows.forEach(r => {
    if (RECORD_GAMES.indexOf(r.game) === -1 || !(r.level >= 0 && r.level < LEVEL_COUNT)) return;
    const k = r.game + '|' + r.name, b = best[k] || (best[k] = { game: r.game, name: r.name, level: -1, first: 0, last: 0 });
    const when = newsDate_(r.date);
    if (r.level > b.level) { b.level = r.level; b.first = when; b.last = when; }
    else if (r.level === b.level && when > b.last) b.last = when;
  });
  Object.keys(best).forEach(k => {
    const b = best[k], g = info[b.game] || {}, n = { kind: 'milestone', id: b.game, name: g.GameName || b.game, icon: g.Icon || '🏁', route: g.PageRoute || '', player: b.name, step: b.level + 1, done: b.level === HARDCORE };
    if (n.done && b.first && t - b.first <= 14 * day) { n.when = b.first; done.push(n); }
    else if (!n.done && b.level >= 3 && b.last && t - b.last <= 7 * day) { n.when = b.last; near.push(n); }
  });
  done.sort((a, b) => b.when - a.when);
  near.sort((a, b) => (b.step - a.step) || (b.when - a.when));
  return done.concat(near).slice(0, 3).map(n => { delete n.when; return n; });
}
// ⚔️ Close call: #2 is within 10% of the family record. 🚦 Jam: 3 or more players within 10% (or tied) at the top.
// Looks at Intermediate → 💀 Hardcore; one story per game (the highest level that has one).
function raceNews_(players, info) {
  const out = [], boards = allBoards_(players);
  RECORD_GAMES.forEach(gid => {
    const b = boards[gid]; if (!b) return;
    const g = info[gid] || {};
    for (let lvl = HARDCORE; lvl >= 2; lvl--) {
      const top = (b.levels[lvl] || {}).top || [];
      const val = r => b.byScore ? r.score : r.timeSec;
      if (top.length < 2 || !(val(top[0]) > 0)) continue;
      const gap = r => val(r) > 0 ? Math.abs(val(top[0]) - val(r)) / val(top[0]) : 9;
      const pack = top.filter(r => gap(r) <= 0.1);
      const base = { id: gid, name: g.GameName || gid, icon: g.Icon || '🏆', route: g.PageRoute || '', level: lvl, byScore: b.byScore };
      if (pack.length >= 3) { out.push(Object.assign(base, { kind: 'jam', players: pack.map(r => r.name), gapPct: gap(pack[pack.length - 1]) })); break; }
      if (pack.length === 2) {
        out.push(Object.assign(base, { kind: 'close', leader: top[0].name, chaser: top[1].name, lead: val(top[0]), behind: Math.abs(val(top[0]) - val(top[1])), gapPct: gap(top[1]) }));
        break;
      }
    }
  });
  out.sort((a, b) => (b.kind === 'jam') - (a.kind === 'jam') || (b.level - a.level) || (a.gapPct - b.gapPct));
  return out.slice(0, 3).map(n => { delete n.gapPct; return n; });
}
// 🎂 Days until the next birthday ('MM-DD'), 0 = today; -1 when not set.
function birthdayIn_(mmdd, now) {
  const m = String(mmdd || '').match(/^(\d{2})-(\d{2})$/); if (!m) return -1;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let next = new Date(now.getFullYear(), +m[1] - 1, +m[2]);
  if (next < today) next = new Date(now.getFullYear() + 1, +m[1] - 1, +m[2]);
  return Math.round((next - today) / 86400000);
}
// 🎂 Admin: set a player's birthday ('MM-DD', or '' to clear). Needs the grown-up PIN.
// 👑 bo-10b (⚽ BlasOff): a finished Family cup — the winning family captain lifts the 🏆 on the Dashboard for a day
// (Settings FamilyCup, newest cup wins; `name` = who played it, `captain` = whose team won — a family member, maybe simulated).
function saveFamilyCup(name, info) {
  info = info || {};
  const names = {}; listProfilesFull().forEach(p => { names[p.Name] = true; });
  const by = String(name || ''), cap = String(info.captain || '');
  if (!names[by] || !names[cap]) return { ok: false };
  const rec = { captain: cap, by: by, team: String(info.team || cap + "'s team").slice(0, 40), size: Math.max(0, Math.min(11, Number(info.size) || 0)),
    level: Math.max(0, Math.min(5, Math.floor(Number(info.level) || 0))), at: new Date().toISOString() };
  saveSetting_('FamilyCup', JSON.stringify(rec));
  return { ok: true, cup: rec };
}
// 🏆 bg-4 (🏆 Board Games chat, 2026-12-11): ➗ Algebros (number-board) + 🔤 Lettercraft (word-board) 📕 full rules —
// 🧑 My Ladder = Settings BoardLadder_<Name> {nb, wb} · 👨‍👩‍👧 Family Cup = BoardCup_<nb|wb> (the running / last cup) + BoardCups_<nb|wb> (winners)
// · 💾 the waiting match = BoardMatch_<numberboard|wordboard>:<key>. The rating step = BoardRules.html ladderApply (keep the two in step).
// A result counts once (its id) → an offline replay or a retry never counts twice; the newest cup / match wins. Pages read them from getSettings_().
const BOARD_G_ = { 'number-board': 'nb', 'word-board': 'wb' };
const BOARD_BOTS_ = [600, 800, 1000, 1200, 1500, 1800];
function boardJson_(st, key, d) { try { const v = st[key]; return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function boardLad_(o) { return Object.assign({ r: 1000, n: 0, w: 0, l: 0, d: 0, peak: 1000, at: 0, last: [], ids: [] }, o || {}); }
function boardLadderApply_(lads, g, res) {
  const P = res.p || [], out = [];
  if (P.length !== 2) return out;
  const k = n => n < 10 ? 40 : 24, elo = (a, b, s, n) => Math.round(k(n) * (s - 1 / (1 + Math.pow(10, (b - a) / 400))));
  const pre = P.map(p => p.bot ? BOARD_BOTS_[Math.max(0, Math.min(5, Number(p.blvl) | 0))] : boardLad_((lads[p.name] || {})[g]).r);
  P.forEach((p, i) => {
    if (p.bot) return;
    const all = lads[p.name] || (lads[p.name] = {}), L = all[g] = boardLad_(all[g]), o = P[1 - i];
    if (L.ids.indexOf(res.id) >= 0) return;
    const s = p.score > o.score ? 1 : p.score < o.score ? 0 : 0.5, from = L.r, d = elo(pre[i], pre[1 - i], s, L.n);
    L.r = Math.max(100, L.r + d); L.n++; if (s === 1) L.w++; else if (s === 0) L.l++; else L.d++;
    L.peak = Math.max(L.peak, L.r); L.at = Number(res.at) || 0;
    L.last = [{ vs: o.bot ? '' : o.name, bot: o.bot ? (Number(o.blvl) | 0) : -1, me: p.score, them: o.score, dr: L.r - from, at: L.at, cup: res.cup ? 1 : 0 }].concat(L.last).slice(0, 10);
    L.ids = [res.id].concat(L.ids).slice(0, 40);
    out.push({ name: p.name, from: from, to: L.r, d: L.r - from, n: L.n });
  });
  return out;
}
function saveBoardResult(gameId, json) {
  const g = BOARD_G_[gameId]; if (!g) return { ok: false };
  let res = null; try { res = JSON.parse(String(json || '').slice(0, 4000)); } catch (e) {}
  if (!res || !Array.isArray(res.p) || res.p.length !== 2) return { ok: false };
  const known = {}; listProfilesFull().forEach(p => { known[p.Name] = true; });
  const clean = { id: String(res.id || '').slice(0, 40), at: Number(res.at) || Date.now(), cup: res.cup ? 1 : 0,
    p: res.p.map(p => ({ name: String((p && p.name) || '').slice(0, 40), bot: !!(p && p.bot), blvl: Math.max(0, Math.min(5, Math.floor(Number(p && p.blvl) || 0))), score: Math.round(Number(p && p.score) || 0) })) };
  if (!clean.id || clean.p.every(p => p.bot) || clean.p.some(p => !p.bot && !known[p.name])) return { ok: false };
  const st = getSettings_(), lads = {};
  clean.p.forEach(p => { if (!p.bot) lads[p.name] = boardJson_(st, 'BoardLadder_' + p.name, {}) || {}; });
  const ch = boardLadderApply_(lads, g, clean);
  ch.forEach(c => saveSetting_('BoardLadder_' + c.name, JSON.stringify(lads[c.name])));
  return { ok: true, changes: ch, ladders: lads };
}
function saveBoardCup(gameId, json) {
  const g = BOARD_G_[gameId]; if (!g) return { ok: false };
  const raw = String(json || ''); if (raw.length > 12000) return { ok: false, why: 'too big' };
  let c = null; try { c = JSON.parse(raw); } catch (e) {}
  if (!c || typeof c !== 'object' || !Array.isArray(c.seats) || c.seats.length < 2 || c.seats.length > 8 || !Array.isArray(c.games) || c.games.length > 40) return { ok: false };
  c.id = String(c.id || '').slice(0, 40); c.at = Number(c.at) || Date.now(); c.g = g;
  c.seats = c.seats.map(s => ({ name: String((s && s.name) || '').slice(0, 40), bot: !!(s && s.bot), blvl: s && s.bot ? Math.max(0, Math.min(5, Number(s.blvl) | 0)) : undefined }));
  const st = getSettings_(), key = 'BoardCup_' + g, old = boardJson_(st, key, null);
  if (old && Number(old.at) > c.at) return { ok: true, kept: 'newer', cup: old };
  saveSetting_(key, JSON.stringify(c));
  const W = c.done && !c.stopped && c.seats[Number(c.win)];
  if (W) {
    const hk = 'BoardCups_' + g, list = boardJson_(st, hk, []) || [];
    if (!list.some(x => x && x.id === c.id)) {
      list.unshift({ id: c.id, at: Number(c.end) || c.at, win: W.name, bot: W.bot, fmt: c.fmt === 'ko' ? 'ko' : 'rr', n: c.seats.length, people: c.seats.filter(s => !s.bot).map(s => s.name) });
      saveSetting_(hk, JSON.stringify(list.slice(0, 12)));
    }
  }
  return { ok: true };
}
function saveBoardMatch(gameId, key, json) {
  if (!BOARD_G_[gameId]) return { ok: false };
  key = String(key || ''); if (!/^(numberboard|wordboard):[^\r\n]{1,40}$/.test(key)) return { ok: false };
  const raw = String(json || ''); if (raw.length > 20000) return { ok: false, why: 'too big' };
  let m = null; try { m = JSON.parse(raw); } catch (e) {}
  if (!m || typeof m !== 'object') return { ok: false };
  const sk = 'BoardMatch_' + key, old = boardJson_(getSettings_(), sk, null), at = Number(m.savedAt || m.cleared) || 0;
  if (old && Number(old.savedAt || old.cleared) > at) return { ok: true, kept: 'newer' };
  saveSetting_(sk, m.cleared ? JSON.stringify({ cleared: at }) : raw);
  return { ok: true };
}
function savePlayerBirthday(name, mmdd, adminPin) {
  if (!verifyAdminPin(adminPin)) throw new Error('The grown-up PIN is not right.');
  if (!name || !listProfilesFull().some(p => p.Name === name)) throw new Error('Pick a player first.');
  const v = String(mmdd || '');
  const m = v.match(/^(\d{2})-(\d{2})$/);
  if (v && !(m && +m[1] >= 1 && +m[1] <= 12 && +m[2] >= 1 && +m[2] <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][+m[1] - 1])) throw new Error('Pick a month and a day.');
  saveSetting_('Birthday_' + name, v);
  return { ok: true, birthday: v };
}

function getGameroomData(player) {
  ensureBuiltInGames_();
  const profile = listProfilesFull().find(p => p.Name === player);
  if (profile) { try { touchSeen_(player); } catch (e) {} }
  const games = getGames().filter(g => g.Status === 'Live');
  // Per-game progress for the player's cards: levels cleared, best stars.
  const progress = {};
  if (profile) {
    const levelGames = { maze: () => mazeProgressFor_(player) };
    Object.keys(LEVEL_GAMES).forEach(id => { levelGames[id] = () => levelProgressFor_(player, id); });
    games.forEach(g => {
      if (!levelGames[g.GameID]) return;
      const p = levelGames[g.GameID]();
      progress[g.GameID] = {
        cleared: p.unlocked, total: LEVEL_COUNT,
        stars: p.best.reduce((n, b) => n + (b ? b.stars : 0), 0),
        best: p.best,
      };
    });
  }
  // Badge count per game (mini games have badges, not timed levels).
  const badges = {};
  if (profile) {
    const pv = progressValues_().slice(1);
    pv.forEach(r => {
      if (r[0] !== player) return;
      const n = String(r[4] || '').split(',').map(t => t.trim()).filter(Boolean).length;
      badges[r[1]] = (badges[r[1]] || 0) + n;
    });
  }
  const actives = activePlayers_(listProfilesFull());
  const records = {};
  Object.keys(progress).forEach(id => { records[id] = recordsFor_(id, actives); });
  const me = profile ? getLeaderboard().filter(x => x.name === player)[0] : null;
  const settings = getSettings_();   // 📚 gr-15a: read once (settings + books)
  return {
    games: games,
    newOrder: gameNewOrder_(),   // 🆕 gro-1
    badges: badges,
    records: records,
    playerAge: profile ? (profile.Age || '') : '',
    progress: progress,
    trophies: me ? me.tokenCount : 0,
    modes: profile ? modesData_([profile]) : modesData_([]),   // ✨ modes-2: mode chips + ✨ Modes you haven't tried
    settings: publicSettings_(settings),
    books: booksFor_(settings, player),   // 📚 gr-15a: Books Corner locks / ✨ new / language (same Settings read)
  };
}

/* ============ 📚 BOOKS CORNER (🎴 Gameroom chat, gr-15a — Gameroom plan §gr-15p) ============
   A Storytime book opens for the WHOLE family once anyone finishes that chapter in 🧳 Avateer → bookOpen(id) adds it to
   Settings BooksOpen (family list). A grown-up's ⚙️ switch (Admin PIN) opens every book for reading time → Settings BooksAll.
   ✨ new = BooksSeen_<Name> (books this player opened) · BooksLang_<Name> = 'en' | 'th'. Every write is one Settings row. */
const BOOK_IDS_ = ['st1', 'st2', 'st3', 'st4', 'st5', 'st6', 'is1'];
function booksList_(v) { try { const x = JSON.parse(String(v || '[]')); return Array.isArray(x) ? x.map(String).filter(id => BOOK_IDS_.indexOf(id) >= 0) : []; } catch (e) { return []; } }
function booksFor_(settings, player) {
  const s = settings || getSettings_(), all = s.BooksAll === true || String(s.BooksAll || '').toUpperCase() === 'TRUE';
  return { open: booksList_(s.BooksOpen), all: all, seen: player ? booksList_(s['BooksSeen_' + player]) : [], lang: player && s['BooksLang_' + player] === 'th' ? 'th' : (player && s['BooksLang_' + player] === 'en' ? 'en' : ''),
    me: player ? parseAvatar_(s['Avatar_' + player]) : null };   // 🧑 gr-15c: YOUR avatar is drawn in the book's pictures (same Settings read)
}
function bookOpen(id) {   // 🧳 Avateer calls this at a chapter's end (📨 Dev chat) — the book opens for everyone
  id = String(id || ''); if (BOOK_IDS_.indexOf(id) < 0) return { ok: false, error: 'book' };
  const lock = LockService.getScriptLock(); try { lock.waitLock(10000); } catch (e) {}
  try { const cur = booksList_(getSettings_().BooksOpen); if (cur.indexOf(id) < 0) { cur.push(id); saveSetting_('BooksOpen', JSON.stringify(cur)); } return { ok: true, open: cur }; }
  finally { try { lock.releaseLock(); } catch (e) {} }
}
function markBooksSeen(name, ids) {
  name = String(name || '').slice(0, 40); if (!name) return { ok: false };
  const add = (Array.isArray(ids) ? ids : [ids]).map(String).filter(id => BOOK_IDS_.indexOf(id) >= 0); if (!add.length) return { ok: true, seen: [] };
  const cur = booksList_(getSettings_()['BooksSeen_' + name]); add.forEach(id => { if (cur.indexOf(id) < 0) cur.push(id); });
  saveSetting_('BooksSeen_' + name, JSON.stringify(cur)); return { ok: true, seen: cur };
}
function setBookLang(name, lang) { name = String(name || '').slice(0, 40); if (!name) return { ok: false }; saveSetting_('BooksLang_' + name, lang === 'th' ? 'th' : 'en'); return { ok: true }; }
function setBooksAll(pin, on) {   // ⚙️ the grown-up switch inside the 📚 Books Corner
  if (!verifyAdminPin(pin)) return { ok: false, error: 'pin' };
  saveSetting_('BooksAll', on ? 'TRUE' : 'FALSE'); return { ok: true, all: !!on };
}

function getAchievementsData(player) {
  const players = activePlayers_(listProfilesFull());
  if (player && players.some(p => p.Name === player)) { try { safeRecordFeats_(player, 'app', { archive: 1 }); } catch (e) {} }
  const mazeBest = {}, bests = {}, records = {};
  RECORD_GAMES.forEach(g => { records[g] = gameRecords_(g, players); });
  players.forEach(p => {
    bests[p.Name] = {};
    RECORD_GAMES.forEach(g => { bests[p.Name][g] = bestFor_(p.Name, g); });
    mazeBest[p.Name] = bests[p.Name].maze;
  });
  return {
    leaderboard: getLeaderboard(),
    mazeRecords: recordsFor_('maze', players),
    mazeBest: mazeBest,
    records: records,
    bests: bests,
    titles: titlesData_(players),
    boards: allBoards_(players),
    players: players.map(p => p.Name),
    recentScores: rankRecent_(recentScores_(players, 10), allBoards_(players)),
    settings: publicSettings_(getSettings_()),
  };
}

function getAdminData() {
  return { players: listProfilesFull(), settings: publicSettings_(getSettings_()) };
}

/* ============ BUILT-IN GAMES (registered automatically) ============ */
// 📏 s1: BUILT_IN_GAMES → GameData.gs (moved word for word with its comment).
// Built-in games that got a new name: an old sheet row still showing the OLD name is renamed once (a name Aowu typed himself is left alone).
const LAUNCHED_GAMES_ = ['glowkeep', 'creatursue', 'pultrick', 'globearth', 'stellore', 'nurterrace'];   // 🎴 gr-33: games that left Soon — their Games-tab row still saying 'Soon' is switched to 'Live' once (the row was added while hidden). Hide one again = take it out of this list AND set the sheet back to Soon.
const RENAMED_GAMES_ = { 'memory': ['Memory Match', 'Memories Match'], 'number-board': ['Number Puzzle Board', 'Algebros'], 'word-board': ['Word Puzzle Board', 'Lettercraft'], 'number-grid': ['Number Grid', 'Digitinct'] };
function ensureBuiltInGames_() {
  const sh = ss_().getSheetByName('Games');
  if (!sh || sh.getLastRow() === 0) return;
  const have = () => {
    const v = sh.getDataRange().getValues();
    const col = v[0].indexOf('GameID'), nc = v[0].indexOf('GameName');
    const sc = v[0].indexOf('Status');
    return { headers: v[0], ids: v.slice(1).map(r => r[col]), names: v.slice(1).map(r => nc >= 0 ? r[nc] : ''), nameCol: nc, stats: v.slice(1).map(r => sc >= 0 ? r[sc] : ''), statCol: sc };
  };
  const stale = h => h.nameCol < 0 ? [] : h.ids.map((id, k) => (RENAMED_GAMES_[id] && h.names[k] === RENAMED_GAMES_[id][0]) ? k : -1).filter(k => k >= 0);
  const soon = h => h.statCol < 0 ? [] : h.ids.map((id, k) => (LAUNCHED_GAMES_.indexOf(id) !== -1 && h.stats[k] === 'Soon') ? k : -1).filter(k => k >= 0);   // 🎴 gr-33
  const now = have();   /* read the tab once (was once per built-in game) */
  if (BUILT_IN_GAMES.every(g => now.ids.indexOf(g.GameID) !== -1) && !stale(now).length && !soon(now).length) return;
  GAMES_MEMO_ = null;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const cur = have(); // re-read inside the lock so two tabs can't both add it
    stale(cur).forEach(k => sh.getRange(k + 2, cur.nameCol + 1).setValue(RENAMED_GAMES_[cur.ids[k]][1]));
    soon(cur).forEach(k => sh.getRange(k + 2, cur.statCol + 1).setValue('Live'));   // 🎴 gr-33 launch
    BUILT_IN_GAMES.forEach(g => {
      if (cur.ids.indexOf(g.GameID) === -1) sh.appendRow(cur.headers.map(h => (g[h] !== undefined ? g[h] : '')));
    });
  } finally {
    lock.releaseLock();
  }
}

/* ============ MAZE EXPLORER ============ */
// Progress row: GameID 'maze', SeriesID 'main', UnlockedLevel = number of
// levels cleared (0-5), Tokens = one badge per level cleared.
const MAZE_LEVEL_BADGES = ['Maze Basic', 'Maze Junior', 'Maze Intermediate', 'Maze Hard', 'Maze Extreme', 'Maze Hardcore'];
// 📏 s1: MAZE_LEVEL_NAMES → GameData.gs (moved word for word).
// Every main game has 6 levels: Basic → Extreme + 💀 Hardcore (opens after Extreme; 1 life, no helpers, ×3 points).
const LEVEL_COUNT = 6, HARDCORE = 5;

function mazeProgressFor_(name) {
  const rows = getProgress(name, 'maze').filter(r => r.SeriesID === 'main');
  const r = rows[0];
  return {
    unlocked: r ? (Number(r.UnlockedLevel) || 0) : 0,
    tokens: r ? String(r.Tokens || '').split(',').map(t => t.trim()).filter(Boolean) : [],
    best: bestFor_(name, 'maze'),
  };
}

function getMazeData(player) {
  const players = activePlayers_(listProfilesFull()).map(p => ({ Name: p.Name, Age: p.Age || '' }));
  const progress = {};
  players.forEach(p => { progress[p.Name] = mazeProgressFor_(p.Name); });
  const st = getSettings_(), avatars = {};
  players.forEach(p => { avatars[p.Name] = parseAvatar_(st['Avatar_' + p.Name]); });   // 🧑 your avatar walks the maze (11w)
  return { players: players, progress: progress, records: recordsFor_('maze', players), settings: publicSettings_(st), avatars: avatars, player: player || '' };
}

// Called when a level is cleared. Merges on the server (never lowers the
// unlocked level, never drops a badge), so an old tab can't undo progress.
function saveMazeResult(name, levelIndex, extra) {
  const idx = Number(levelIndex);
  if (!name || !(idx >= 0 && idx < MAZE_LEVEL_BADGES.length)) throw new Error('Bad maze result.');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const cur = mazeProgressFor_(name);
    const unlocked = Math.max(cur.unlocked, idx + 1);
    const badge = MAZE_LEVEL_BADGES[idx];
    const tokens = cur.tokens.indexOf(badge) === -1 ? cur.tokens.concat([badge]) : cur.tokens;
    saveProgress(name, 'maze', 'main', unlocked, tokens);
    const res = { unlocked: unlocked, tokens: tokens, newBadge: cur.tokens.indexOf(badge) === -1 ? badge : '' };
    return Object.assign(res, safeLogScore_(name, 'maze', idx, MAZE_LEVEL_NAMES[idx], extra));
  } finally {
    lock.releaseLock();
  }
}

/* ============ LEVEL-BASED GAMES (shared: Stacking, Code the Robot, ...) ============ */
// 📏 s1: LEVEL_GAMES → GameData.gs (moved word for word with its comment).
function levelGame_(gameId) {
  const g = LEVEL_GAMES[gameId];
  if (!g) throw new Error('Unknown game.');
  return g;
}
function levelProgressFor_(name, gameId) {
  const g = levelGame_(gameId);
  const r = getProgress(name, gameId).filter(x => x.SeriesID === 'main')[0];
  const unlocked = r ? (Number(r.UnlockedLevel) || 0) : 0;
  return {
    unlocked: Math.max(unlocked, g.legacyCleared ? g.legacyCleared(name) : 0),
    tokens: r ? String(r.Tokens || '').split(',').map(t => t.trim()).filter(Boolean) : [],
    best: bestFor_(name, gameId),
  };
}
function getLevelGameData(gameId, player) {
  levelGame_(gameId);
  const players = activePlayers_(listProfilesFull()).map(p => ({ Name: p.Name, Age: p.Age || '' }));
  const progress = {};
  players.forEach(p => { progress[p.Name] = levelProgressFor_(p.Name, gameId); });
  const out = { players: players, progress: progress, settings: publicSettings_(getSettings_()), player: player || '' };
  // Pinball: how many ball skins each player has unlocked (Collection line "ballskin").
  // Dodgy Hopper: every player's avatar (the hopper is your own avatar).
  if (gameId === 'turbo') out.ghosts = ghostSummaries_('turbo', players);
  if (gameId === 'snakeast') { out.progressGate = {}; out.progressCastle = {}; out.snakeEndless = {}; const f = featRows_(); players.forEach(p => { out.progressGate[p.Name] = levelProgressFor_(p.Name, 'snakigate'); out.progressCastle[p.Name] = levelProgressFor_(p.Name, 'snakastle'); const e = {}; f.forEach(r => { if (r.name === p.Name && r.game === 'snakeast' && /^end[0-5]$/.test(r.stat)) e[Number(r.stat.slice(3))] = Number(r.value) || 0; }); out.snakeEndless[p.Name] = e; }); out.snakeSkins = {}; players.forEach(p => { out.snakeSkins[p.Name] = snakeSkinsFor_(featsFor_(p.Name)); }); }   // 🐍 Snakize page: all three boards + ♾️ Endless bests
  if (gameId === 'soul-bopper') out.bopper = bopperData_(players);
  if (gameId === 'polyplot') out.polyplot = polyplotData_(players);
  if (gameId === 'eyes-brain') out.ebr = ebrData_(players);
  if (gameId === 'nogshot') { out.nogClubs = nogClubsOwned_(players); try { out.nogDaily = nogDaily_(players); } catch (e) { console.error('nog daily: ' + e.message); } try { out.nogRange = nogRange_(players); } catch (e) { console.error('nog range: ' + e.message); } try { out.nogCup = nogCup_(players); } catch (e) { console.error('nog cup: ' + e.message); } try { out.nogSwipe = nogSwipe_(players); } catch (e) { console.error('nog swipe: ' + e.message); } try { out.nogWays = nogWays_(players); } catch (e) { console.error('nog ways: ' + e.message); } }   // 🥏⚽ nog-r6a own bests   // 🦝 nog-r5b flags back per player   // 🎯 nog-r4a best per basket   // 🌟 nog-r3d today's hole + Nog's board   // ⛳ nog-r3a 🗂️ clubs each player owns + their 🎒 bag (Settings NogBag_<Name>)
  if (gameId === 'pultrick') { try { out.pultrick = pultrickData_(players); } catch (e) { console.error('pultrick: ' + e.message); } }   // 🪝 pul-r2 today's job: family results + days in a row (PultrickCode.gs)
  if (gameId === 'globearth') { try { out.geDaily = globearthDaily_(players); } catch (e) { console.error('globearth daily: ' + e.message); } }   // 🌋 ge-r12 🌟 today's place: family flags + days in a row (GlobearthCode.gs)
  if (gameId === 'numbrew') { try { out.numbrew = numbrewData_(players); } catch (e) { console.error('numbrew: ' + e.message); } }   // 🧪 nb-r1 family wall · today's special · tracks (NumbrewCode.gs)
  if (gameId === 'boxstery') { try { out.boxDaily = boxDaily_(players); } catch (e) { console.error('box daily: ' + e.message); } }   // 🧩 pb-r4a 📬 Tock's morning parcel (family board + streaks)
  if (gameId === 'geoscout') out.geoJourney = geoJourneyData_(players);   // 🔢 GeoScout 📖 Journey: chapters done per player (feat journeys)
  if (gameId === 'geoscout' || gameId === 'number-board' || gameId === 'eyes-brain') out.numberSkins = numberSkinsOwned_(players);   // 🎨 number looks each player may use (item line + GeoScout Journey chapters)
  if (gameId === 'wisdeck') { out.wisCards = wisCardRows_(); out.wisDaily = wisDaily_(); const all = activePlayers_(listProfilesFull()); out.wdBack = {}; all.forEach(p => { try { out.wdBack[p.Name] = itemsFor_(p.Name, all).owned.wdback || 0; } catch (e) { out.wdBack[p.Name] = 0; } }); }   // 🃏 sheet-tab cards + 📅 today's family board + 🂠 card backs owned
  if (gameId === 'wisdeck') { out.progressCount = {}; out.progressJack = {}; players.forEach(p => { out.progressCount[p.Name] = levelProgressFor_(p.Name, 'wiscount'); out.progressJack[p.Name] = levelProgressFor_(p.Name, 'wisjack'); }); }   // 🃏 WisDeck page shows all three boards   // 👀🧠 🎯 today's family number + 🏅 brain levels + 🔢 keypad skins owned   // ⬛ field journal + line trails owned   // 👻💣 battle unlocks (+ bomb skins, round 4)
  if (gameId === 'td-draprincess') { out.progressFarmer = {}; out.progressCoral = {}; out.progressNight = {}; players.forEach(p => { out.progressFarmer[p.Name] = levelProgressFor_(p.Name, 'td-farmer'); out.progressCoral[p.Name] = levelProgressFor_(p.Name, 'td-coral'); out.progressNight[p.Name] = levelProgressFor_(p.Name, 'td-night'); }); }   // 👨‍🌾 fd-1: TD-Stories shows book 2's board too · 🐙 cp-1a: + book 3
  if (gameId === 'alignext') { out.progressOmni = {}; players.forEach(p => { out.progressOmni[p.Name] = levelProgressFor_(p.Name, 'omnifile'); }); }   // 🔴 Alignext page shows both boards (Drop + ❌⭕ Omnifile)
  if (gameId === 'pokadif') { out.progressCase = {}; players.forEach(p => { out.progressCase[p.Name] = levelProgressFor_(p.Name, 'pokadif-case'); }); }   // 📖 pk-3a: the page shows the Detective Adventure board too
  if (gameId === 'pokadif') { out.progressArcade = {}; players.forEach(p => { out.progressArcade[p.Name] = levelProgressFor_(p.Name, 'pokadif-arcade'); }); }   // 🔍 pk-2b: the page shows the ⏱️ Arcade board too
  if (gameId === 'beat-corner') { out.progressPiano = {}; out.progressDrums = {}; players.forEach(p => { out.progressPiano[p.Name] = levelProgressFor_(p.Name, 'beat-piano'); out.progressDrums[p.Name] = levelProgressFor_(p.Name, 'beat-drums'); }); }   // 🎹 🥁 BeatCorner shows the Piano + Drums boards too (plan 11-bc)
  if (gameId === 'beat-corner') out.familySongs = safeFamilySongs_();   // 🎼 Song Maker: every family song (plan 11-bc round 4)
  { const st = out.settings; out.avatars = {}; players.forEach(p => { out.avatars[p.Name] = parseAvatar_(st['Avatar_' + p.Name]); }); }   // 🧑 every level game gets every player's avatar (plan 11w: an avatar in every game)
  if (gameId === 'word-board') out.meanings = wordMeaningRows_();   // 📖 the Word Meanings tab (looked-up words + grown-up fixes) wins over the built-in list
  if (gameId === 'georead') out.meanings = wordMeaningRows_();   // 🔤 GeoRead word cards: the Word Meanings tab wins over the built-in list
  if (gameId === 'georead' || gameId === 'word-board' || gameId === 'eyes-brain' || gameId === 'imaword' || gameId === 'spellspin' || gameId === 'crackaword') out.letterSkins = letterSkinsOwned_(players);   // 🎨 extra letter looks each player may use (item line + Alphabet Road chapters)
  if (gameId === 'number-grid') { out.progressSpots = {}; players.forEach(p => { out.progressSpots[p.Name] = levelProgressFor_(p.Name, 'picnic-spots'); }); out.spots = spotsData_(players); }   // 🧺 dg-3c: the Picnic Spots board + 🌟 today's picnic
  if (gameId === 'dashboree') out.dashDaily = dashDaily_();   // 🌟 db-r1d2: Today's Party family board
  if (gameId === 'gridrone') out.gdDaily = gridroneDaily_(players);   // 📡 gd-r4d: today's Daily signal + who found it + days in a row + stamp days
  if (gameId === 'closecret') out.cc = ccData_(players);   // 🌡️ cc-r5 🌟 Daily Secret day + family line + streaks · ⚡ best counts
  if (gameId === 'imaword' || gameId === 'paintpult') out.today = today_();   // 🌟 iw-r3: the Daily ImaWord day = the SERVER's day (one family board, whatever the device clock says)
  if (gameId === 'georead') { const st = out.settings; out.journey = {}; players.forEach(p => { try { out.journey[p.Name] = JSON.parse(st['GeoJourney_' + p.Name] || '{}') || {}; } catch (e) { out.journey[p.Name] = {}; } }); }   // 🗺️ Alphabet Road progress
  if (gameId === 'double-up') { const f = featRows_(); out.challenge = {}; players.forEach(p => { const tile = f.filter(r => r.name === p.Name && r.game === 'double-up' && r.stat === 'chTile').reduce((m, r) => Math.max(m, Number(r.value) || 0), 0), score = f.filter(r => r.name === p.Name && r.game === 'double-up' && r.stat === 'chScore').reduce((m, r) => Math.max(m, Number(r.value) || 0), 0); if (tile || score) out.challenge[p.Name] = { tile: tile, score: score }; }); }   // 🏔️ Challenge bests (feats)
  if (gameId === 'brawl-buddies') { out.progressAdv = {}; players.forEach(p => { out.progressAdv[p.Name] = levelProgressFor_(p.Name, 'brawenture'); }); }   // 🗺️ Brawenture board (tales cleared → next tale opens)
  if (gameId === 'brawl-buddies') { out.batDesigns = {}; players.forEach(p => { try { const d = JSON.parse(out.settings['Racket_' + p.Name] || 'null'); if (d) out.batDesigns[p.Name] = d; } catch (e) {} }); }   // 🏏 bs-1 a melee pickup = YOUR Batstick
  if (gameId === 'brawl-buddies') { const all = activePlayers_(listProfilesFull()); out.gear = {}; all.forEach(p => { const o = itemsFor_(p.Name, all).owned; if (o.brawlgear > 0) out.gear[p.Name] = o.brawlgear - 1; }); }   // 🥊 best Brawl gear owned (step index), drawn in fights
  if (gameId === 'pinball' || gameId === 'sla-brall' || gameId === 'blasoff') { const all = activePlayers_(listProfilesFull()); out.ballSkins = {}; out.rackets = {}; out.ballTrails = {}; out.feathers = {}; all.forEach(p => { const o = itemsFor_(p.Name, all).owned; out.ballSkins[p.Name] = o.ballskin || 0; out.rackets[p.Name] = o.racket || 0; out.bats = out.bats || {}; out.bats[p.Name] = o.batstick || 0; out.ballTrails[p.Name] = o.balltrail || 0; out.feathers[p.Name] = o.feather || 0; }); }   // ⚾ one ball-skin list for Pinball + SlaBrall; 🏓 rackets owned
  if (gameId === 'flingdom') { try { out.flingDaily = flingDaily_(players); } catch (e) { console.error('fling daily: ' + e.message); } }   // 🌟 fl-d1 today's notice (family board + streaks)
  if (gameId === 'flingdom') { out.progressBow = {}; players.forEach(p => { out.progressBow[p.Name] = levelProgressFor_(p.Name, 'flingbow'); }); }
  if (gameId === 'flingdom') { out.progressSiege = {}; players.forEach(p => { out.progressSiege[p.Name] = levelProgressFor_(p.Name, 'flingsiege'); }); }   // 🏰 fl-s1b: the Siege Yard board   // 🏹 fl-c3b: the page shows the Flingbow 🎯 Target board too
  if (gameId === 'flingdom') { const all = activePlayers_(listProfilesFull()); out.javSkins = {}; out.bowRack = {}; all.forEach(p => { const w = itemsFor_(p.Name, all).ways; out.javSkins[p.Name] = (w.javskin || []).map(Boolean); out.bowRack[p.Name] = (w.bowrack || []).map(Boolean); }); }   // 🗡️ fl-j2: which themed javelins each player owns (Collection line javskin ways, JavSkins.WAYS order)   // 🏹 fl-c4a: + the Bow Rack (Collection line bowrack ways, BowRack.WAYS order) — one itemsFor_ per player
  if (gameId === 'pyraspike') { const all = activePlayers_(listProfilesFull()); out.ballSkins = {}; out.tableSkins = {}; all.forEach(p => { const o = itemsFor_(p.Name, all).owned; out.ballSkins[p.Name] = o.ballskin || 0; out.tableSkins[p.Name] = o.tableskin || 0; }); out.bombs = bopperData_(players); }   // 🎨 PyraDive pd-4c: 🎱 ball skins · 🏓 table looks · 💣 Soul Bopper bombs for 🌀 Spark Party
  if (gameId === 'pyraspike') { const st = getSettings_(); out.looks = {}; activePlayers_(listProfilesFull()).forEach(p => { try { const v = st['PyraLooks_' + p.Name]; if (v) out.looks[p.Name] = JSON.parse(v); } catch (e) {} }); }   // 🎨 pd-4e: each player's picked looks (server row PyraLooks_<Name>)
  return out;
}
// 👀🧠 Eyes Brain Riot (11k round 4): 🎯 daily family number — the same 12 (8 digits + 4 letters, 24ink-x3; was 8 digits) for everyone today (made on the page from the date),
// ONE try per player per day, kept in Settings EyesDaily = {date, scores: {name: {score, right, secs}}}; 🏅 Brain level = feat longest (longest number remembered perfectly)
function eyesDaily_() {
  const d = jsonSetting_(getSettings_(), 'EyesDaily', {}) || {}, today = today_(), sc = d.date === today && d.scores ? d.scores : {};
  return { date: today, board: Object.keys(sc).map(k => ({ name: k, score: Number(sc[k].score) || 0, right: Number(sc[k].right) || 0, len: Number(sc[k].len) || 8, secs: Number(sc[k].secs) || 0 })).sort((a, b) => b.score - a.score || a.secs - b.secs) };
}
function brainLevels_(players) { const names = {}, out = {}; players.forEach(p => { names[p.Name] = true; }); featRows_().forEach(r => { if (r.game === 'eyes-brain' && r.stat === 'longest' && names[r.name]) out[r.name] = Math.max(out[r.name] || 0, Number(r.value) || 0); }); return out; }
function ebrData_(players) { const all = activePlayers_(listProfilesFull()), pads = {}; all.forEach(p => { try { pads[p.Name] = itemsFor_(p.Name, all).owned.ebrpad || 0; } catch (e) { pads[p.Name] = 0; } }); return { daily: eyesDaily_(), brain: brainLevels_(players), pads: pads }; }
function safeEyes_(players) { try { return { daily: eyesDaily_(), brain: brainLevels_(players) }; } catch (e) { return null; } }
function saveEyesDaily(name, rec) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const r = rec || {}, today = today_();
  if (r.date && r.date !== today) return { already: false, late: true, daily: eyesDaily_() };   // a page left open past midnight
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let first = false, right = 0, len = 8;
  try {
    let d = jsonSetting_(getSettings_(), 'EyesDaily', {}) || {}; if (d.date !== today || !d.scores) d = { date: today, scores: {} };
    // 24ink-x3: the page sends len (12); a page still open from before the push sends none = the old 8-digit number. Score cap 5000 ≫ the best 12 (12 × 10 × 2 × 1.3 × 1.5 × 1.2 ≈ 562).
    if (!d.scores[name]) { len = Number(r.len) === 12 ? 12 : 8; right = Math.max(0, Math.min(len, Math.floor(Number(r.right) || 0))); d.scores[name] = { score: Math.max(0, Math.min(5000, Math.round(Number(r.score) || 0))), right: right, len: len, secs: Math.max(0, Math.min(3600, Math.round(Number(r.secs) || 0))) }; saveSetting_('EyesDaily', JSON.stringify(d)); first = true; }
  } finally { lock.releaseLock(); }
  const out = { already: !first, daily: eyesDaily_() };
  if (first) out.feats = safeRecordFeats_(name, 'eyes-brain', { daily: 1, digits: right, perfects: right === len ? 1 : 0, longest: right === len ? len : 0 });
  return out;
}
// 🎁 daily treasure counters (today): best run of perfect rounds + longest Challenge
function ebrDaily_(name, stats) {
  try { const d = dailyRoom_(getSettings_(), name, today_()); d.ebrRow = Math.max(d.ebrRow || 0, Number(stats.bestCombo) || 0); d.ebrLen = Math.max(d.ebrLen || 0, Number(stats.challenge) || 0); saveSetting_('Daily_' + name, JSON.stringify(d)); } catch (e) { console.error('eyes daily: ' + e.message); }
}
// ⬛ Polyplot: per player {journal (Settings Polyplot_<Name>), trails owned (item line polytrail)}
function polyplotData_(players) {
  const st = getSettings_(), all = activePlayers_(listProfilesFull()), out = {};
  players.forEach(p => { let j = {}; try { j = JSON.parse(st['Polyplot_' + p.Name] || '{}') || {}; } catch (e) { j = {}; }
    let trails = 0; try { trails = itemsFor_(p.Name, all).owned.polytrail || 0; } catch (e) {}
    out[p.Name] = { journal: { kinds: j.kinds || {}, coins: j.coins || {} }, trails: trails }; });
  return out;
}
// 📖 merge one game's catches + coins into the journal; jc_<theme> feats (field types caught) unlock the theme's 🐾 pet. Also 🎁 daily counters.
const PP_FIELD_ = ['calm', 'energetic', 'lazy', 'enraged'], PP_HIDDEN_ = ['egg', 'mole', 'mimic', 'ghost', 'legend'];
function polyplotSave_(name, stats) {
  try {
    const st = getSettings_(), jr = stats.jr;
    if (jr && PP_THEMES_.indexOf(jr.theme) >= 0) {
      let j = {}; try { j = JSON.parse(st['Polyplot_' + name] || '{}') || {}; } catch (e) { j = {}; }
      j.kinds = j.kinds || {}; j.coins = j.coins || {}; const K = j.kinds[jr.theme] = j.kinds[jr.theme] || {};
      Object.keys(jr.kinds || {}).forEach(k => { const v = Math.floor(Number(jr.kinds[k])); if (/^[a-z]{2,12}$/.test(k) && v > 0) K[k] = (K[k] || 0) + Math.min(v, 99); });
      j.coins[jr.theme] = (j.coins[jr.theme] || 0) + Math.max(0, Math.min(500, Math.floor(Number(jr.coins) || 0)));
      saveSetting_('Polyplot_' + name, JSON.stringify(j));
      const field = PP_FIELD_.filter(k => K[k] > 0).length + (PP_HIDDEN_.some(k => K[k] > 0) ? 1 : 0);
      if (field > 0) stats['jc_' + jr.theme] = field;
      const tot = Object.keys(K).reduce((a, k) => a + K[k], 0); if (tot > 0) stats['jt_' + jr.theme] = tot;
    }
    const d = dailyRoom_(st, name, today_()); d.ppCatch = (d.ppCatch || 0) + (Number(stats.catches) || 0); d.ppChain = Math.max(d.ppChain || 0, Number(stats.bestChain) || 0); saveSetting_('Daily_' + name, JSON.stringify(d));
  } catch (e) { console.error('polyplot save: ' + e.message); }
  delete stats.jr;
}
// 👻💣 Soul Bopper: per player {bestWin} from the feats (battle wins vs bots open the next level, like Stage clears)
function bopperData_(players) {
  const out = {}, rows = featRows_().filter(r => r.game === 'soul-bopper');
  players.forEach(p => { const f = {}; rows.forEach(r => { if (r.name === p.Name) f[r.stat] = Number(r.value) || 0; }); out[p.Name] = bopperInfo_(f); });
  return out;
}
const BOP_WORLDS_ = ['dino', 'sea', 'dance', 'robot', 'space', 'sky', 'zombie'];
// 💣 bomb skins: per world 1 (Plain) + play 5 games + catch 20 + win Hard + (win Extreme/Hardcore or beat the world's boss); fun extras from feats
function bopperInfo_(f) {
  const worlds = {}, themes = {}, extras = [];
  BOP_WORLDS_.forEach(k => { worlds[k] = f['w_' + k] || 0; const wl = f['wl_' + k] || 0; themes[k] = 1 + ((f['g_' + k] || 0) >= 5 ? 1 : 0) + ((f['c_' + k] || 0) >= 20 ? 1 : 0) + (wl >= 4 ? 1 : 0) + (wl >= 5 || worlds[k] >= 6 ? 1 : 0); });
  if ((f.pooGames || 0) >= 3) extras.push('poo'); if ((f.blocks || 0) >= 300) extras.push('melon'); if ((f.wins || 0) >= 3) extras.push('cake'); if ((f.chains || 0) >= 20) extras.push('balloon');
  if ((f.comebacks || 0) >= 5) extras.push('teddy'); if ((f.triple || 0) >= 1) extras.push('volcano'); if ((f.catches || 0) + (f.bots || 0) >= 100) extras.push('gold');
  return { bestWin: f.bestWin || 0, wins: f.wins || 0, worlds: worlds, themes: themes, extras: extras };
}
// 🎁 daily treasure counters (today): blocks broken + pops that caught 2 or more
function bopperDaily_(name, stats) {
  try { const d = dailyRoom_(getSettings_(), name, today_()); d.sbBlocks = (d.sbBlocks || 0) + (Number(stats.blocks) || 0); if ((Number(stats.multi) || 0) >= 2) d.sbMulti = (d.sbMulti || 0) + 1; d.sbHits = (d.sbHits || 0) + (Number(stats.hits) || 0); saveSetting_('Daily_' + name, JSON.stringify(d)); } catch (e) { console.error('bopper daily: ' + e.message); }
}
// BeatCorner: one record per song in Settings Beat_<Name> = {level: {song: {score, acc, stars, passed, combo}}}; passing 5 songs in a level clears it (badge + next level).
const BEAT_SONGS_ = 10, BEAT_TO_CLEAR_ = 5;
function saveBeatSong(name, levelIndex, songIndex, rec, extra) {
  const lvl = Number(levelIndex), song = Number(songIndex);
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  if (!(lvl >= 0 && lvl < 6) || !(song >= 0 && song < BEAT_SONGS_)) throw new Error('Bad song.');
  const r = rec || {}, lock = LockService.getScriptLock(); lock.waitLock(10000);
  let all, passedCount;
  try {
    all = jsonSetting_(getSettings_(), 'Beat_' + name, {});
    const L = all[lvl] || (all[lvl] = {}), o = L[song] || {};
    L[song] = { score: Math.max(Number(o.score) || 0, Math.round(Number(r.score) || 0)), acc: Math.max(Number(o.acc) || 0, Math.min(1, Number(r.acc) || 0)), stars: Math.max(Number(o.stars) || 0, Math.min(3, Number(r.stars) || 0)), passed: !!(o.passed || r.passed), combo: Math.max(Number(o.combo) || 0, Number(r.combo) || 0) };
    saveSetting_('Beat_' + name, JSON.stringify(all));
    passedCount = Object.keys(L).filter(k => L[k] && L[k].passed).length;
  } finally { lock.releaseLock(); }
  const res = saveLevelResult('beat-corner', name, lvl, Object.assign({}, extra || {}, { score: Math.round(Number(r.score) || 0), stars: Number(r.stars) || 0, cleared: passedCount >= BEAT_TO_CLEAR_ }));
  res.beat = all; res.passedCount = passedCount;
  return res;
}
// 🎼 BeatCorner Song Maker (plan 11-bc round 4): songs the family records / writes, kept in the "Beat Songs" tab,
// played by everyone on 🎹 Piano, 🥁 Drums or 🎸 Band at their own level. Notes = [{t (beats), k (key 0–17), o (octave −1…1), d (beats, 0 = tap)}].
const SONGS_TAB = 'Beat Songs';
const SONGS_COL = { id: 0, maker: 1, name: 2, emoji: 3, bpm: 4, style: 5, notes: 6, made: 7, plays: 8, likes: 9, best: 10, deleted: 11 };
const SONGS_HEADERS = [
  ['Song ID', 'songId', 'Made by the app. Do not edit.'],
  ['Maker', 'maker', 'Who made the song (Profiles name)'],
  ['Name', 'name', 'The song name the maker gave it'],
  ['Emoji', 'emoji', 'The song picture'],
  ['BPM', 'bpm', 'Speed it was made at (50–200)'],
  ['Style', 'style', 'Drum beat for 🥁 Drums / 🎸 Band: rock · pop · march · samba · swing · klong · electro'],
  ['Notes', 'notes', 'JSON list of notes {t, k, o, d} — made by the app'],
  ['Made', 'made', 'When it was first saved'],
  ['Plays', 'plays', 'How many times the family played it'],
  ['Likes', 'likes', 'JSON list of players who ❤️ it'],
  ['Best', 'best', 'JSON top scores {name, score, part, lvl}'],
  ['Deleted', 'deleted', '"yes" = the maker threw it away (kept for history)']
];
const SONGS_WIDTH = SONGS_HEADERS.length, SONGS_PER_PLAYER_ = 10, SONG_MAX_NOTES_ = 800, SONG_STYLES_ = ['rock', 'pop', 'march', 'samba', 'swing', 'klong', 'electro'];
function songsSheet_() {
  let sh = ss_().getSheetByName(SONGS_TAB);
  if (!sh) { sh = ss_().insertSheet(SONGS_TAB); sh.getRange(1, 1, 1, SONGS_WIDTH).setValues([SONGS_HEADERS.map(h => h[0] + '\n' + h[1])]); styleSongsSheet(); }
  return sh;
}
// Look of the Beat Songs tab (sheet standard). Safe to re-run from the editor.
function styleSongsSheet() {
  const sh = ss_().getSheetByName(SONGS_TAB); if (!sh) return;
  try {
    const head = sh.getRange(1, 1, 1, SONGS_WIDTH);
    head.setValues([SONGS_HEADERS.map(h => '🔒 ' + h[0] + '\n' + h[1])]).setBackground('#7A5CFA').setFontColor('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([SONGS_HEADERS.map(h => h[2])]);
    sh.setRowHeight(1, 46); sh.setFrozenRows(1); sh.setFrozenColumns(3);
    sh.getRange(2, 1, sh.getMaxRows() - 1, SONGS_WIDTH).setNumberFormat('@').setFontSize(10).setVerticalAlignment('middle').setWrap(false);
    [130, 110, 170, 60, 60, 80, 260, 130, 60, 160, 220, 70].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getBandings().forEach(b => b.remove());
    sh.getRange(1, 1, sh.getMaxRows(), SONGS_WIDTH).applyRowBanding().setHeaderRowColor('#7A5CFA').setFirstRowColor('#FFFFFF').setSecondRowColor('#F1ECFF');
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET).filter(x => String(x.getDescription()).indexOf('🔒 STEAM Playground') === 0).forEach(x => x.remove());
    sh.protect().setDescription('🔒 STEAM Playground — Beat Songs (app managed)').setWarningOnly(true);
  } catch (e) { Logger.log('styleSongsSheet: ' + e.message); }
}
let SONGS_MEMO_ = null;
function beatSongRows_() {
  if (SONGS_MEMO_ && SONGS_MEMO_.ss === ss_()) return SONGS_MEMO_.rows;
  const sh = ss_().getSheetByName(SONGS_TAB), C = SONGS_COL; let rows = [];
  if (sh && sh.getLastRow() > 1) {
    const j = (v, f) => { try { const x = JSON.parse(v || ''); return x == null ? f : x; } catch (e) { return f; } };
    rows = sh.getRange(2, 1, sh.getLastRow() - 1, SONGS_WIDTH).getValues().map((r, i) => ({ row: i + 2, id: String(r[C.id]).trim(), maker: String(r[C.maker]), name: String(r[C.name]), emoji: String(r[C.emoji]), bpm: Number(r[C.bpm]) || 90,
      style: String(r[C.style]) || 'pop', notes: j(r[C.notes], []), made: String(r[C.made]), plays: Number(r[C.plays]) || 0, likes: j(r[C.likes], []), best: j(r[C.best], []), deleted: String(r[C.deleted]).toLowerCase() === 'yes' })).filter(x => x.id);
  }
  SONGS_MEMO_ = { ss: ss_(), rows: rows };
  return rows;
}
function writeBeatSong_(c) {
  const sh = songsSheet_(), row = [c.id, c.maker, c.name, c.emoji, String(c.bpm), c.style, JSON.stringify(c.notes), c.made, String(c.plays || 0), JSON.stringify(c.likes || []), JSON.stringify(c.best || []), c.deleted ? 'yes' : ''];
  if (c.row) sh.getRange(c.row, 1, 1, SONGS_WIDTH).setValues([row]);
  else { const r = sh.getLastRow() + 1; sh.getRange(r, 1, 1, SONGS_WIDTH).setNumberFormat('@').setValues([row]); c.row = r; }
  SONGS_MEMO_ = null;
}
function cleanSongNotes_(notes) {
  const seen = {}, out = [];
  (Array.isArray(notes) ? notes : []).slice(0, SONG_MAX_NOTES_ * 2).forEach(n => {
    const t = Math.round((Number(n && n.t) || 0) * 4) / 4, k = Math.floor(Number(n && n.k)), o = Math.max(-1, Math.min(1, Math.round(Number(n && n.o) || 0))), d = Math.max(0, Math.min(16, Math.round((Number(n && n.d) || 0) * 4) / 4));
    if (!(t >= 0 && t <= 2000) || !(k >= 0 && k <= 17)) return;
    const key = t + ':' + k + ':' + o; if (seen[key]) return; seen[key] = 1; out.push({ t: t, k: k, o: o, d: d });
  });
  out.sort((a, b) => a.t - b.t || a.k - b.k);
  return out.slice(0, SONG_MAX_NOTES_);
}
function publicSong_(c) { return { id: c.id, maker: c.maker, name: c.name, emoji: c.emoji, bpm: c.bpm, style: c.style, notes: c.notes, made: c.made, plays: c.plays, likes: c.likes, best: c.best }; }
function familySongs_() { return beatSongRows_().filter(c => !c.deleted).map(publicSong_); }
function safeFamilySongs_() { try { return familySongs_(); } catch (e) { return []; } }
function saveMySong(name, song) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const g = song || {}, notes = cleanSongNotes_(g.notes);
  if (notes.length < 4) throw new Error('A song needs at least 4 notes.');
  const title = String(g.name || '').replace(/[<>]/g, '').trim().slice(0, 30) || 'My song', emoji = String(g.emoji || '🎵').slice(0, 4), bpm = Math.max(50, Math.min(200, Math.round(Number(g.bpm) || 90))), style = SONG_STYLES_.indexOf(g.style) >= 0 ? g.style : 'pop';
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  let row, isNew = false;
  try {
    const rows = beatSongRows_();
    row = g.id ? rows.find(c => c.id === String(g.id) && !c.deleted) : null;
    if (row && row.maker !== name) throw new Error('Only the maker can change this song.');
    if (!row) { if (rows.filter(c => c.maker === name && !c.deleted).length >= SONGS_PER_PLAYER_) throw new Error('You have ' + SONGS_PER_PLAYER_ + ' songs already — throw one away first.');
      row = { id: 's' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), maker: name, plays: 0, likes: [], best: [], made: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') }; isNew = true; }
    Object.assign(row, { name: title, emoji: emoji, bpm: bpm, style: style, notes: notes });
    writeBeatSong_(row);
  } finally { lock.releaseLock(); }
  const feats = isNew ? safeRecordFeats_(name, 'beat-piano', { songsMade: 1 }) : null;
  return { song: publicSong_(row), songs: familySongs_(), feats: feats, isNew: isNew };
}
function deleteMySong(name, id) {
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try { const row = beatSongRows_().find(c => c.id === String(id) && !c.deleted); if (!row) throw new Error('Song not found.'); if (row.maker !== name) throw new Error('Only the maker can throw this song away.'); row.deleted = true; writeBeatSong_(row); }
  finally { lock.releaseLock(); }
  return { songs: familySongs_() };
}
function likeFamilySong(name, id) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let row;
  try { row = beatSongRows_().find(c => c.id === String(id) && !c.deleted); if (!row) throw new Error('Song not found.'); const i = row.likes.indexOf(name); if (i >= 0) row.likes.splice(i, 1); else row.likes.push(name); writeBeatSong_(row); }
  finally { lock.releaseLock(); }
  return { id: row.id, likes: row.likes };
}
// a family song was played: plays + top 3 (best per player), feats for the player, 🎧 for the maker when someone else plays it
function playedFamilySong(name, id, part, levelIndex, rec, stats) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let row;
  try {
    row = beatSongRows_().find(c => c.id === String(id) && !c.deleted); if (!row) throw new Error('Song not found.');
    const score = Math.max(0, Math.round(Number(rec && rec.score) || 0)), lvl = Math.max(0, Math.min(5, Math.floor(Number(levelIndex) || 0))), pt = ['piano', 'drums', 'band'].indexOf(part) >= 0 ? part : 'piano';
    row.plays = (row.plays || 0) + 1;
    const mine = row.best.find(b => b.name === name);
    if (!mine) row.best.push({ name: name, score: score, part: pt, lvl: lvl }); else if (score > mine.score) Object.assign(mine, { score: score, part: pt, lvl: lvl });
    row.best.sort((a, b) => b.score - a.score); row.best = row.best.slice(0, 10);
    writeBeatSong_(row);
  } finally { lock.releaseLock(); }
  const feats = safeRecordFeats_(name, part === 'drums' ? 'beat-drums' : 'beat-piano', Object.assign({}, stats || {}, { famPlays: 1 }));
  if (row.maker !== name) safeRecordFeats_(row.maker, 'beat-piano', { songPlays: 1 });
  return { id: row.id, plays: row.plays, best: row.best.slice(0, 3), feats: feats };
}
// 🎹 🥁 BeatCorner Piano / Drums (plan 11-bc): one record per song in Settings BeatPiano_<Name> / BeatDrums_<Name>; 6 songs a level, passing 3 clears it.
const BEAT_PARTS_ = { piano: { gid: 'beat-piano', key: 'BeatPiano_' }, drums: { gid: 'beat-drums', key: 'BeatDrums_' } }, BEAT_PART_SONGS_ = 6, BEAT_PART_CLEAR_ = 3;
function saveBeatPart(part, name, levelIndex, songIndex, rec, extra) {
  const P = BEAT_PARTS_[part], lvl = Number(levelIndex), song = Number(songIndex);
  if (!P) throw new Error('Bad part.');
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  if (!(lvl >= 0 && lvl < 6) || !(song >= 0 && song < BEAT_PART_SONGS_)) throw new Error('Bad song.');
  const r = rec || {}, lock = LockService.getScriptLock(); lock.waitLock(10000);
  let all, passedCount;
  try {
    all = jsonSetting_(getSettings_(), P.key + name, {});
    const L = all[lvl] || (all[lvl] = {}), o = L[song] || {};
    L[song] = { score: Math.max(Number(o.score) || 0, Math.round(Number(r.score) || 0)), acc: Math.max(Number(o.acc) || 0, Math.min(1, Number(r.acc) || 0)), stars: Math.max(Number(o.stars) || 0, Math.min(3, Number(r.stars) || 0)), passed: !!(o.passed || r.passed), combo: Math.max(Number(o.combo) || 0, Number(r.combo) || 0) };
    saveSetting_(P.key + name, JSON.stringify(all));
    passedCount = Object.keys(L).filter(k => L[k] && L[k].passed).length;
  } finally { lock.releaseLock(); }
  const res = saveLevelResult(P.gid, name, lvl, Object.assign({}, extra || {}, { score: Math.round(Number(r.score) || 0), stars: Number(r.stars) || 0, cleared: passedCount >= BEAT_PART_CLEAR_ }));
  res.beat = all; res.passedCount = passedCount;
  return res;
}
function saveLevelResult(gameId, name, levelIndex, extra) {
  const g = levelGame_(gameId);
  const idx = Number(levelIndex);
  if (!name || !(idx >= 0 && idx < g.badges.length)) throw new Error('Bad level result.');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const cur = levelProgressFor_(name, gameId);
    // Score games (pinball) log every game; only a game that reached the
    // level goal (extra.cleared !== false) unlocks the next level / badge.
    const cleared = !(extra && extra.cleared === false);
    const unlocked = cleared ? Math.max(cur.unlocked, idx + 1) : cur.unlocked;
    const badge = g.badges[idx];
    const isNew = cleared && cur.tokens.indexOf(badge) === -1;
    const tokens = isNew ? cur.tokens.concat([badge]) : cur.tokens;
    if (cleared) saveProgress(name, gameId, 'main', unlocked, tokens);
    const res = { unlocked: unlocked, tokens: tokens, newBadge: isNew ? badge : '' };
    Object.assign(res, safeLogScore_(name, gameId, idx, g.levelNames ? g.levelNames[idx] : badge, extra));
    if (typeof artMarkResult_ === 'function') artMarkResult_(name, gameId);   // 🏭 af-4 level result → one material drop
    if (gameId === 'boxstery' && cleared && typeof artBoxLoot_ === 'function') { try { res.gift = artBoxLoot_(name, idx, extra); } catch (e) { console.error('box gift: ' + e.message); } }   // 🧩 pb-r1c Tock's gift (a cleared box)
    if (/^pokadif/.test(gameId) && extra && extra.stats && extra.stats.guests) { try { pkGuestsSave_(name, extra.stats.guests); } catch (e) { console.error('pokadif guests: ' + e.message); } }   // 📔 pk-7e4
    if (extra && extra.stats) { res.feats = safeRecordFeats_(name, gameId, extra.stats); snakeDaily_(name, gameId, extra.stats); }
    if (gameId === 'nogshot') { try { res.nogClubs = nogClubsFor_(name); } catch (e) { console.error('nog clubs: ' + e.message); } }   // ⛳ nog-r3a a club earned by THIS round shows on the result card
    return res;
  } finally {
    lock.releaseLock();
  }
}

/* ============ SCORES (finish times, stars, points) ============ */
// One row per finished level, any game. Created automatically the first
// time a score is saved — nothing to set up by hand. The code reads the
// columns BY POSITION (SCORES_COL), so header wording can be changed freely;
// never insert, delete or reorder columns (add new ones at the end).
const SCORES_TAB = 'Scores';
const SCORES_COL = { id: 0, date: 1, name: 2, game: 3, level: 4, levelName: 5, theme: 6, timeSec: 7, stars: 8, score: 9 };
const SCORES_HEADERS = [
  ['Score ID', 'scoreId', 'Made by the app. Do not edit.'],
  ['Date', 'date', 'yyyy-MM-dd HH:mm (script time zone)'],
  ['Player', 'name', 'Name exactly as on the Profiles tab'],
  ['Game', 'gameId', 'GameID from the Games tab (maze, stacking-sim, ...)'],
  ['Level #', 'level', '1 = Basic · 2 = Junior · 3 = Intermediate · 4 = Hard · 5 = Extreme'],
  ['Level', 'levelName', 'Level name'],
  ['Theme', 'theme', 'Theme / world the player picked'],
  ['Time (sec)', 'timeSec', 'Seconds from first move to finish'],
  ['Stars', 'stars', '0-3'],
  ['Score', 'score', 'Points (score-based games such as Pinball); blank otherwise'],
];
const SCORES_WIDTH = SCORES_HEADERS.length;

function scoresSheet_() {
  let sh = ss_().getSheetByName(SCORES_TAB);
  if (!sh) {
    sh = ss_().insertSheet(SCORES_TAB);
    sh.getRange(1, 1, 1, SCORES_WIDTH).setValues([SCORES_HEADERS.map(h => h[0] + '\n' + h[1])]);
    styleScoresSheet();
  }
  return sh;
}

// Look of the Scores tab (sheet standard). Safe to re-run any time from the
// editor: never touches the data, only formatting and the warning lock.
function styleScoresSheet() {
  const sh = ss_().getSheetByName(SCORES_TAB);
  if (!sh) return;
  try {
    const head = sh.getRange(1, 1, 1, SCORES_WIDTH);
    head.setValues([SCORES_HEADERS.map(h => '🔒 ' + h[0] + '\n' + h[1])])
      .setBackground('#607D8B').setFontColor('#FFFFFF').setFontWeight('bold')
      .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([SCORES_HEADERS.map(h => h[2])]);
    sh.setRowHeight(1, 46);
    sh.setFrozenRows(1);
    sh.setFrozenColumns(3);
    sh.getRange(2, 1, sh.getMaxRows() - 1, SCORES_WIDTH).setNumberFormat('@').setFontSize(10).setVerticalAlignment('middle');
    [115, 145, 140, 110, 78, 110, 110, 90, 78, 90].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getRange(2, 1, sh.getMaxRows() - 1, 1).setFontFamily('Roboto Mono').setFontColor('#757575');
    sh.getRange(2, 5, sh.getMaxRows() - 1, 5).setHorizontalAlignment('center');
    sh.getBandings().forEach(b => b.remove());
    sh.getRange(1, 1, sh.getMaxRows(), SCORES_WIDTH).applyRowBanding()
      .setHeaderRowColor('#607D8B').setFirstRowColor('#FFFFFF').setSecondRowColor('#ECEFF1');
    // App-managed log: whole tab warning-locked (the web app is not affected).
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET)
      .filter(p => String(p.getDescription()).indexOf('🔒 STEAM Playground') === 0).forEach(p => p.remove());
    sh.protect().setDescription('🔒 STEAM Playground — Scores (app managed)').setWarningOnly(true);
  } catch (e) {
    Logger.log('styleScoresSheet: ' + e.message); // looks only — never block a save
  }
}

let SCORES_MEMO_ = null; // { ss, rows } — read the tab once per request
function scoreRows_() {
  if (SCORES_MEMO_ && SCORES_MEMO_.ss === ss_()) return SCORES_MEMO_.rows;
  const sh = ss_().getSheetByName(SCORES_TAB);
  let rows = [];
  if (sh && sh.getLastRow() > 1) {
    const C = SCORES_COL;
    rows = sh.getRange(2, 1, sh.getLastRow() - 1, SCORES_WIDTH).getValues()
      .filter(r => String(r[C.id]).trim() !== '') // rows without an id are ignored
      .map(r => ({
        date: r[C.date] instanceof Date ? Utilities.formatDate(r[C.date], Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') : String(r[C.date]),
        name: String(r[C.name]), game: String(r[C.game]), level: Number(r[C.level]) - 1,
        levelName: String(r[C.levelName]), theme: String(r[C.theme]),
        timeSec: Number(r[C.timeSec]) || 0, stars: Number(r[C.stars]) || 0, score: Number(r[C.score]) || 0,
      }));
  }
  SCORES_MEMO_ = { ss: ss_(), rows: rows };
  return rows;
}

// Best result per level (index 0-4) for one player: fastest time, most stars.
function bestFor_(name, gameId) {
  const best = [null, null, null, null, null, null];
  scoreRows_().forEach(r => {
    if (r.name !== name || r.game !== gameId || !(r.level >= 0 && r.level < LEVEL_COUNT)) return;
    const b = best[r.level] || (best[r.level] = { timeSec: 0, stars: 0, score: 0, plays: 0 });
    b.plays++;
    if (r.score > b.score) { b.score = r.score; b.theme = r.theme; }   // 🗺️ lb-2: the map / theme of the best run (Archive)
    if (r.timeSec > 0 && (!b.timeSec || r.timeSec < b.timeSec)) { b.timeSec = r.timeSec; if (!b.score) b.theme = r.theme; }
    if (r.stars > b.stars) b.stars = r.stars;
  });
  return best;
}

// Fastest finish per level among the given (active) players.
function recordsFor_(gameId, players) {
  const names = {};
  players.forEach(p => { names[p.Name] = true; });
  const rec = [null, null, null, null, null, null];
  scoreRows_().forEach(r => {
    if (r.game !== gameId || !names[r.name] || !(r.level >= 0 && r.level < LEVEL_COUNT) || !(r.timeSec > 0)) return;
    if (!rec[r.level] || r.timeSec < rec[r.level].timeSec) rec[r.level] = { name: r.name, timeSec: r.timeSec, stars: r.stars, date: r.date };
  });
  return rec;
}

// Games shown on the Achievements records board.
const RECORD_GAMES = ['gearide', 'blasoff3d', 'pyradive3d', 'pyradive3d-takraw', 'stellore', 'pultrick', 'numbrew', 'globearth', 'stacking-sim3d', 'block-drop3d', 'pinball3d', 'pinball3d-duo', 'maze3d', 'glowkeep', 'creatursue', 'gridrone', 'typonster', 'sortopus', 'taglight', 'nogshot', 'flingdom', 'flingbow', 'flingsiege', 'dashboree', 'boxstery', 'paintpult', 'crackaword', 'imaword', 'spellspin', 'closecret', 'gopalm', 'avatarealm', 'maze', 'stacking-sim', 'robot-adventure', 'checkers', 'chess', 'pinball', 'hopper', 'turbo', 'memory', 'math-quest', 'number-grid', 'pop-blocks', 'block-drop', 'double-up', 'number-board', 'word-board', 'sweet-swap', 'beat-corner', 'sla-brall', 'blasoff', 'pose-party', 'brawl-buddies', 'brawenture', 'alignext', 'omnifile', 'snakeast', 'snakigate', 'snakastle', 'soul-bopper', 'polyplot', 'eyes-brain', 'wisdeck', 'wiscount', 'wisjack', 'beat-piano', 'beat-drums', 'geoscout', 'georead', 'artifactory', 'td-draprincess', 'td-farmer', 'td-coral', 'td-night', 'pyraspike', 'pokadif', 'sciencetory', 'pokadif-arcade', 'pokadif-case'];
// Per level: the fastest finish and the top score among active players.
function gameRecords_(gameId, players) {
  const names = {};
  players.forEach(p => { names[p.Name] = true; });
  const out = [0, 1, 2, 3, 4, 5].map(() => ({ fast: null, top: null }));
  scoreRows_().forEach(r => {
    if (r.game !== gameId || !names[r.name] || !(r.level >= 0 && r.level < LEVEL_COUNT)) return;
    const o = out[r.level];
    if (r.timeSec > 0 && (!o.fast || r.timeSec < o.fast.timeSec)) o.fast = { name: r.name, timeSec: r.timeSec, stars: r.stars };
    if (r.score > 0 && (!o.top || r.score > o.top.score)) o.top = { name: r.name, score: r.score, timeSec: r.timeSec, stars: r.stars };
  });
  return out;
}

// "Who played this game" + Leader points, shown under How to play on every main game's level picker.
// Leader points = levels cleared (Basic 100 … Extreme 500, Hardcore 1000) + medals per level for the best score and the
// fastest time among the family (🥇 300 · 🥈 200 · 🥉 100) + 20 per best star + 5 per game played (max 250).
const LEADER_LEVEL_PTS = [100, 200, 300, 400, 500, 1000], LEADER_MEDAL = [300, 200, 100];
function getGameLeaders(gameId, who) {   // 🎪 b5c: + who (the cover's player) → the event ribbon (events + mine)
  if (RECORD_GAMES.indexOf(gameId) === -1) throw new Error('Unknown game.');
  const players = activePlayers_(listProfilesFull()), names = {};
  players.forEach(p => { names[p.Name] = true; });
  const rows = scoreRows_().filter(r => r.game === gameId && names[r.name] && r.level >= 0 && r.level < LEVEL_COUNT);
  const P = {};
  const me = n => P[n] || (P[n] = { name: n, levels: 0, hardcore: false, bestScore: 0, bestTime: 0, stars: 0, plays: 0, last: '', pts: { levels: 0, score: 0, time: 0, stars: 0, plays: 0 }, medals: [] });
  rows.forEach(r => { const m = me(r.name); m.plays++; if (r.score > m.bestScore) m.bestScore = r.score; if (r.date > m.last) m.last = r.date; });
  rows.forEach(r => { const h = String(r.theme || '').split(' · ')[0].trim(); if (!h) return; const ways = me(r.name).ways || (me(r.name).ways = {}), w = ways[h] || (ways[h] = { best: 0, plays: 0 }); w.plays++; if (r.score > w.best) w.best = r.score; });   // 🏆 pd-3c: best per way to play (Theme head) → PyraDive's sport columns
  players.forEach(p => { const pr = gameId === 'maze' ? mazeProgressFor_(p.Name) : levelProgressFor_(p.Name, gameId);
    if (!pr.unlocked && !P[p.Name]) return; const m = me(p.Name); m.levels = Math.min(LEVEL_COUNT, pr.unlocked); m.hardcore = pr.unlocked >= LEVEL_COUNT;
    for (let i = 0; i < m.levels; i++) m.pts.levels += LEADER_LEVEL_PTS[i];
    (pr.best || []).forEach(b => { if (b) { m.stars += b.stars || 0; if (b.timeSec > 0 && (!m.bestTime || b.timeSec < m.bestTime)) m.bestTime = b.timeSec; } }); });
  // medals per level: best score and fastest time
  for (let lv = 0; lv < LEVEL_COUNT; lv++) {
    const byName = {}; rows.filter(r => r.level === lv && r.stars > 0 || (r.level === lv && r.score > 0)).forEach(r => { const b = byName[r.name] || (byName[r.name] = { score: 0, time: 0 }); if (r.score > b.score) b.score = r.score; if (r.stars > 0 && r.timeSec > 0 && (!b.time || r.timeSec < b.time)) b.time = r.timeSec; });
    const list = Object.keys(byName);
    list.filter(n => byName[n].score > 0).sort((a, b) => byName[b].score - byName[a].score).slice(0, 3).forEach((n, i) => { me(n).pts.score += LEADER_MEDAL[i]; me(n).medals.push({ lv: lv, kind: 'score', place: i + 1 }); });
    list.filter(n => byName[n].time > 0).sort((a, b) => byName[a].time - byName[b].time).slice(0, 3).forEach((n, i) => { me(n).pts.time += LEADER_MEDAL[i]; me(n).medals.push({ lv: lv, kind: 'time', place: i + 1 }); });
  }
  const out = Object.keys(P).map(n => { const m = P[n]; m.pts.stars = m.stars * 20; m.pts.plays = Math.min(250, m.plays * 5); m.total = m.pts.levels + m.pts.score + m.pts.time + m.pts.stars + m.pts.plays; return m; })
    .sort((a, b) => b.total - a.total || b.levels - a.levels || a.name.localeCompare(b.name));
  const st = getSettings_();
  out.forEach(m => { m.avatar = parseAvatar_(st['Avatar_' + m.name]); m.house = st['House_' + m.name] || ''; });
  const byScore = rows.some(r => r.score > 0);
  const events = typeof eventsForCover_ === 'function' ? eventsForCover_(players, st, String(who || '')) : null;   // 🎪 b5c: same players + Scores + Settings memo = 0 extra reads
  const boards = coverBoards_(rows, out, byScore); boards.cup = typeof eventCupBoard_ === 'function' ? eventCupBoard_(events, gameId) : [];   // 🏆 b5d: Weekend Cup champions on the cover
  return { game: gameId, players: out, byScore: byScore, boards: boards, events: events };   // 🧱 b1b: + the cover's boards
}
// 🧱 b1b (Game Baseline): the 🎬 cover takes turns between boards — 🏆 best (= players order) · 📅 this week's best · 📈 most improved
// (most new personal bests, any level, last 7 days — Aowu 2026-11-15) · 🎮 most played. Top 3 each: {name, v (number), t (label)}.
function coverBoards_(rows, out, byScore) {
  const day = 864e5, d0 = new Date(Date.now() - 7 * day);
  let cut; try { cut = Utilities.formatDate(d0, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'); } catch (e) { cut = d0.toISOString().slice(0, 16).replace('T', ' '); }
  const val = r => byScore ? r.score : (r.stars * 100000 - Math.min(99999, r.timeSec > 0 ? r.timeSec : 99999));
  const best = {}, wk = {}, imp = {}, wkN = {};
  rows.slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0).forEach(r => {
    const k = r.name + '|' + r.level, v = val(r), recent = r.date >= cut;
    if (recent) { wkN[r.name] = (wkN[r.name] || 0) + 1; if (byScore && (!(r.name in wk) || r.score > wk[r.name])) wk[r.name] = r.score; if (!(k in best) || v > best[k]) imp[r.name] = (imp[r.name] || 0) + 1; }
    if (!(k in best) || v > best[k]) best[k] = v;
  });
  const top = (m, t) => Object.keys(m).filter(n => m[n] > 0).sort((a, b) => m[b] - m[a] || a.localeCompare(b)).slice(0, 3).map(n => ({ name: n, v: m[n], t: t(m[n]) }));
  const played = {}; out.forEach(m => { if (m.plays) played[m.name] = m.plays; });
  return {
    week: byScore ? top(wk, v => '🏆 ' + v) : top(wkN, v => v + ' finish' + (v === 1 ? '' : 'es')),
    improved: top(imp, v => v + ' new best' + (v === 1 ? '' : 's')),
    played: top(played, v => v + ' game' + (v === 1 ? '' : 's'))
  };
}

// Achievement Archive leaderboards: for every game and level, each player's best run, ranked.
// Score games rank by score (then faster time); time-only games (Maze) by the fastest time.
const MINI_RECORD_GAMES = ['color-match', 'count-match', 'code-robot', 'trash-pointer'];
let BOARDS_MEMO_ = null;
function allBoards_(players) {
  if (BOARDS_MEMO_ && BOARDS_MEMO_.ss === ss_()) return BOARDS_MEMO_.boards;
  const boards = {};
  RECORD_GAMES.concat(MINI_RECORD_GAMES).forEach(g => { boards[g] = gameBoard_(g, players); });
  BOARDS_MEMO_ = { ss: ss_(), boards: boards };
  return boards;
}
function gameBoard_(gameId, players) {
  const names = {};
  players.forEach(p => { names[p.Name] = true; });
  const big = RECORD_GAMES.indexOf(gameId) !== -1, nLv = big ? LEVEL_COUNT : 5;   // main games: 6 levels (with 💀 Hardcore)
  const rows = scoreRows_().filter(r => r.game === gameId && names[r.name] && r.level >= 0 && r.level < nLv);
  const byScore = rows.some(r => r.score > 0);
  const better = (a, b) => {
    if (byScore) { if (a.score !== b.score) return a.score > b.score; }
    else if (a.stars !== b.stars && !(a.timeSec && b.timeSec)) return a.stars > b.stars;
    if (a.timeSec && b.timeSec && a.timeSec !== b.timeSec) return a.timeSec < b.timeSec;
    if (a.timeSec !== b.timeSec) return !!a.timeSec;
    return a.stars > b.stars;
  };
  const levels = Array.from({ length: nLv }, () => ({}));
  const tries = Array.from({ length: nLv }, () => ({}));   // how many times each player finished each level (Archive detail cards)
  rows.forEach(r => { tries[r.level][r.name] = (tries[r.level][r.name] || 0) + 1; const cur = levels[r.level][r.name]; if (!cur || better(r, cur)) levels[r.level][r.name] = r; });
  if (gameId === 'eyes-brain' || gameId === 'geoscout' || gameId === 'georead' || gameId === 'artifactory') {   // 👀🧠 / 🔢 best per way to play per level (detail card)
    const ways = Array.from({ length: nLv }, () => ({}));
    rows.forEach(r => { const w = String(r.theme || '').split(' · ')[0] || '🔢 Classic'; const cur = ways[r.level][w]; if (!cur || r.score > cur.score) ways[r.level][w] = { name: r.name, score: r.score, stars: r.stars }; });
    return { byScore: byScore, levels: levels.map((m, lv) => { const list = Object.keys(m).map(k => m[k]).sort((a, b) => better(a, b) ? -1 : better(b, a) ? 1 : 0);
      return { top: list.slice(0, 5).map(r => ({ name: r.name, score: r.score, timeSec: r.timeSec, stars: r.stars, date: r.date, theme: r.theme, tries: tries[lv][r.name] || 1 })), more: Math.max(0, list.length - 5), ways: ways[lv] }; }) };
  }
  return {
    byScore: byScore,
    levels: levels.map((m, lv) => {
      const list = Object.keys(m).map(n => m[n]).sort((a, b) => better(a, b) ? -1 : better(b, a) ? 1 : 0);
      return { top: list.slice(0, 5).map(r => ({ name: r.name, score: r.score, timeSec: r.timeSec, stars: r.stars, date: r.date, theme: r.theme, tries: tries[lv][r.name] || 1 })), more: Math.max(0, list.length - 5) };
    }),
  };
}
// Marks a recent finish with its family rank (1–3) when that run is a level record.
function rankRecent_(list, boards) {
  return list.map(r => {
    const b = boards[r.game], top = b && b.levels[r.level] ? b.levels[r.level].top : [];
    const i = top.findIndex(x => x.name === r.name && x.score === r.score && x.timeSec === r.timeSec);
    return Object.assign({}, r, { rank: i >= 0 && i < 3 ? i + 1 : 0 });
  });
}

function recentScores_(players, n) {
  const names = {};
  players.forEach(p => { names[p.Name] = true; });
  return scoreRows_().filter(r => names[r.name]).slice(-n).reverse();
}

// The badge / level save must never fail because of the Scores log: if the
// log write breaks (sheet renamed, protection, quota) the progress is still
// saved and the reason is returned (and written to the Executions log).
function safeLogScore_(name, gameId, levelIdx, levelName, extra) {
  try {
    return logScore_(name, gameId, levelIdx, levelName, extra);
  } catch (e) {
    console.error('Scores log failed: ' + e.message);
    return { timeSec: 0, best: null, personalBest: false, firstTime: false, scoreError: String(e.message || e) };
  }
}

// Adds one Scores row (called inside the save lock). Returns personal-best
// info for the result screen. Bad or missing numbers are simply left blank.
function logScore_(name, gameId, levelIdx, levelName, extra) {
  extra = extra || {};
  const t = Math.round(Number(extra.timeSec));
  const timeSec = t > 0 && t < 36000 ? t : '';
  const st = Math.round(Number(extra.stars));
  const stars = st >= 0 && st <= 3 ? st : '';
  const sc = Math.round(Number(extra.score));
  const score = sc >= 0 && sc < 1e9 ? sc : '';
  const theme = String(extra.theme || '').slice(0, 40);
  const before = bestFor_(name, gameId)[levelIdx];
  const isBest = timeSec !== '' && (!before || !before.timeSec || timeSec < before.timeSec);
  const isHigh = score !== '' && (!before || score > (before.score || 0));

  const sh = scoresSheet_();
  // Insert after the last row that has an id (stray formatting never makes ghost rows).
  const last = sh.getLastRow();
  let row = 2;
  if (last > 1) {
    const ids = sh.getRange(2, 1, last - 1, 1).getValues();
    for (let i = ids.length - 1; i >= 0; i--) { if (String(ids[i][0]).trim() !== '') { row = i + 3; break; } }
  }
  const tz = Session.getScriptTimeZone();
  const now = new Date();
  const id = 'S' + Utilities.formatDate(now, tz, 'yyMMddHHmmss') + Math.floor(Math.random() * 900 + 100);
  const rowVals = [id, Utilities.formatDate(now, tz, 'yyyy-MM-dd HH:mm'), name, gameId, levelIdx + 1, levelName || '',
    theme, timeSec, stars, score].map(v => String(v));
  sh.getRange(row, 1, 1, SCORES_WIDTH).setNumberFormat('@').setValues([rowVals]);
  SCORES_MEMO_ = null;
  if (typeof dashTouch_ === 'function') dashTouch_();   // 🔁 db-1: open Dashboards show it by themselves
  const after = bestFor_(name, gameId)[levelIdx];
  return { timeSec: timeSec || 0, best: after, personalBest: isBest, newHighScore: isHigh, firstTime: !before };
}

// Recent finishes with the game's display name and icon (Dashboard feed).
function recentWithNames_(players, n) {
  const byId = {};
  BUILT_IN_GAMES.forEach(g => { byId[g.GameID] = { name: g.GameName, icon: g.Icon }; });
  getGames().forEach(g => { byId[g.GameID] = { name: g.GameName, icon: g.Icon }; });
  return recentScores_(players, n).map(r => Object.assign({}, r, {
    gameName: (byId[r.game] && byId[r.game].name) || r.game,
    icon: (byId[r.game] && byId[r.game].icon) || '🎮',
  }));
}

/* ============ LOOKS (themes) ============ */
// Each player picks their own look; stored in Settings as Theme_<Name>.
// The plain 'Theme' key is the family default (Dashboard, Admin).
const THEME_KEYS = ['classic', 'racing', 'princess', 'architect', 'hologram', 'retro', 'cyberpunk'];
function savePlayerTheme(name, theme, pin) {
  if (THEME_KEYS.indexOf(theme) === -1) throw new Error('Unknown look.');
  if (!listProfilesFull().some(p => p.Name === name)) throw new Error('Unknown player.');
  checkPlayerPin_(name, pin);   // only the player (their PIN) can change their look
  saveSetting_('Theme_' + name, theme);
  try { safeRecordFeats_(name, 'app', { looks: 1 }); } catch (e) {}
  return { name: name, theme: theme };
}

/* ============ MINI GAMES (Color Match, Count & Match, mini Code the Robot, Trash Pointer) ============ */
// Progress row per game: GameID, SeriesID 'main', UnlockedLevel = stages
// cleared, Tokens = badges. Older versions stored a running score in
// UnlockedLevel; MINI_GAMES[id].stages caps it so old rows still work.
const MINI_GAMES = {
  'color-match':   { name: 'Color Match',    stages: 8 },
  'count-match':   { name: 'Count & Match',  stages: 6 },
  'code-robot':    { name: 'Code the Robot', stages: 5 },
  'trash-pointer': { name: 'Trash Pointer',  stages: 11 },
};
function miniProgressAll_(names) {
  const v = progressValues_().slice(1);
  const out = {};
  names.forEach(n => { out[n] = {}; Object.keys(MINI_GAMES).forEach(id => { out[n][id] = { unlocked: 0, tokens: [] }; }); });
  v.forEach(r => {
    if (!out[r[0]] || !MINI_GAMES[r[1]] || r[2] !== 'main') return;
    out[r[0]][r[1]] = {
      unlocked: Math.min(MINI_GAMES[r[1]].stages - 1, Number(r[3]) || 0),
      tokens: String(r[4] || '').split(',').map(t => t.trim()).filter(Boolean),
    };
  });
  return out;
}
function getMiniData(player) {
  const players = activePlayers_(listProfilesFull()).map(p => ({ Name: p.Name, Age: p.Age || '' }));
  return { players: players, progress: miniProgressAll_(players.map(p => p.Name)), settings: publicSettings_(getSettings_()), player: player || '' };
}
// A stage was cleared (or a speed round finished). Merges under a lock:
// never lowers the stage, never duplicates a badge, logs a Scores row.
function saveMiniResult(name, gameId, stageIdx, badge, extra) {
  const g = MINI_GAMES[gameId];
  const idx = Number(stageIdx);
  if (!g || !name || !(idx >= 0 && idx < g.stages)) throw new Error('Bad mini game result.');
  extra = extra || {};
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const cur = miniProgressAll_([name])[name][gameId];
    const unlocked = Math.min(g.stages - 1, Math.max(cur.unlocked, extra.speed ? cur.unlocked : idx + 1));
    const b = String(badge || '').slice(0, 80);
    const isNew = !!b && cur.tokens.indexOf(b) === -1;
    const tokens = isNew ? cur.tokens.concat([b]) : cur.tokens;
    saveProgress(name, gameId, 'main', unlocked, tokens);
    const res = { unlocked: unlocked, tokens: tokens, newBadge: isNew ? b : '' };
    return Object.assign(res, safeLogScore_(name, gameId, Math.min(idx, 4), String(extra.levelName || ('Stage ' + (idx + 1))), extra));
  } finally {
    lock.releaseLock();
  }
}

/* ============ FEATS: counts → badges (bronze/silver/gold) → Titles ============ */
// One row per player + game + stat, created automatically (tab "Feats").
// Columns are read BY POSITION (FEATS_COL); add new columns only at the end.
// kind 'sum' adds up every game, 'max' keeps the best, 'min' keeps the
// smallest non-zero (e.g. fewest moves to checkmate).
const FEATS_TAB = 'Feats';
const FEATS_COL = { id: 0, name: 1, game: 2, stat: 3, value: 4, updated: 5 };
const FEATS_HEADERS = [
  ['Feat ID', 'featId', 'Player|Game|Stat — made by the app. Do not edit.'],
  ['Player', 'name', 'Name exactly as on the Profiles tab'],
  ['Game', 'gameId', 'GameID (checkers, chess, pinball)'],
  ['Stat', 'stat', 'What is counted (see FEAT_DEFS in Code.gs)'],
  ['Value', 'value', 'Total, best or fewest — depends on the stat'],
  ['Updated', 'updated', 'yyyy-MM-dd HH:mm'],
];
const FEATS_WIDTH = FEATS_HEADERS.length;
// 📏 s1: FEAT_DEFS → GameData.gs (moved word for word).
const TIER_NAMES = ['Bronze', 'Silver', 'Gold'], TIER_ICONS = ['🥉', '🥈', '🥇'];
// 📏 s1: TITLE_DEFS → GameData.gs (moved word for word with its comment).
function featVal_(f, g, s) { return Number(((f || {})[g] || {})[s]) || 0; }
function featsSheet_() {
  let sh = ss_().getSheetByName(FEATS_TAB);
  if (!sh) {
    sh = ss_().insertSheet(FEATS_TAB);
    sh.getRange(1, 1, 1, FEATS_WIDTH).setValues([FEATS_HEADERS.map(h => h[0] + '\n' + h[1])]);
    styleFeatsSheet();
  }
  return sh;
}
// Look of the Feats tab (sheet standard). Safe to re-run from the editor.
function styleFeatsSheet() {
  const sh = ss_().getSheetByName(FEATS_TAB);
  if (!sh) return;
  try {
    const head = sh.getRange(1, 1, 1, FEATS_WIDTH);
    head.setValues([FEATS_HEADERS.map(h => '🔒 ' + h[0] + '\n' + h[1])])
      .setBackground('#7E57C2').setFontColor('#FFFFFF').setFontWeight('bold')
      .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([FEATS_HEADERS.map(h => h[2])]);
    sh.setRowHeight(1, 46); sh.setFrozenRows(1); sh.setFrozenColumns(2);
    sh.getRange(2, 1, sh.getMaxRows() - 1, FEATS_WIDTH).setNumberFormat('@').setFontSize(10).setVerticalAlignment('middle');
    [200, 130, 100, 120, 80, 140].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getRange(2, 1, sh.getMaxRows() - 1, 1).setFontFamily('Roboto Mono').setFontColor('#757575');
    sh.getBandings().forEach(b => b.remove());
    sh.getRange(1, 1, sh.getMaxRows(), FEATS_WIDTH).applyRowBanding().setHeaderRowColor('#7E57C2').setFirstRowColor('#FFFFFF').setSecondRowColor('#F3EEFB');
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET)
      .filter(p => String(p.getDescription()).indexOf('🔒 STEAM Playground') === 0).forEach(p => p.remove());
    sh.protect().setDescription('🔒 STEAM Playground — Feats (app managed)').setWarningOnly(true);
  } catch (e) {
    Logger.log('styleFeatsSheet: ' + e.message);
  }
}
let FEATS_MEMO_ = null;
function featRows_() {
  if (FEATS_MEMO_ && FEATS_MEMO_.ss === ss_()) return FEATS_MEMO_.rows;
  const sh = ss_().getSheetByName(FEATS_TAB);
  let rows = [];
  if (sh && sh.getLastRow() > 1) {
    const C = FEATS_COL;
    rows = sh.getRange(2, 1, sh.getLastRow() - 1, FEATS_WIDTH).getValues()
      .map((r, i) => ({ row: i + 2, id: String(r[C.id]).trim(), name: String(r[C.name]), game: String(r[C.game]), stat: String(r[C.stat]), value: Number(r[C.value]) || 0 }))
      .filter(r => r.id);
  }
  FEATS_MEMO_ = { ss: ss_(), rows: rows };
  return rows;
}
function featsFor_(name) {
  const out = {};
  featRows_().forEach(r => { if (r.name !== name) return; (out[r.game] = out[r.game] || {})[r.stat] = r.value; });
  return out;
}
function tierOf_(def, value) {
  if (!def.tiers || !value) return 0;
  let t = 0;
  def.tiers.forEach((need, i) => { if (def.kind === 'min' ? value <= need : value >= need) t = i + 1; });
  return t;
}
// Badges a player has from their feats: [{game, stat, name, icon, tier, tierName, value, next}]
function featBadges_(f) {
  const out = [];
  Object.keys(FEAT_DEFS).forEach(game => Object.keys(FEAT_DEFS[game]).forEach(stat => {
    const d = FEAT_DEFS[game][stat]; if (d.hidden) return;
    const value = featVal_(f, game, stat), tier = tierOf_(d, value);
    out.push({ game: game, stat: stat, name: d.name, icon: d.icon, tier: tier, tierName: tier ? TIER_NAMES[tier - 1] : '', medal: tier ? TIER_ICONS[tier - 1] : '',
      value: value, next: tier < 3 ? d.tiers[tier] : null, kind: d.kind, unit: d.unit || '' });
  }));
  return out;
}
function titleContext_(name, players) {
  const cleared = {}, bigGames = ['gearide', 'stellore', 'pultrick', 'numbrew', 'globearth', 'glowkeep', 'creatursue', 'gridrone', 'typonster', 'sortopus', 'taglight', 'nogshot', 'flingdom', 'dashboree', 'boxstery', 'paintpult', 'crackaword', 'imaword', 'spellspin', 'closecret', 'gopalm', 'avatarealm', 'maze', 'stacking-sim', 'robot-adventure', 'checkers', 'chess', 'pinball', 'hopper', 'turbo', 'memory', 'math-quest', 'number-grid', 'pop-blocks', 'block-drop', 'double-up', 'number-board', 'word-board', 'sweet-swap', 'beat-corner', 'sla-brall', 'blasoff', 'pose-party', 'brawl-buddies', 'alignext', 'omnifile', 'snakeast', 'snakigate', 'snakastle', 'soul-bopper', 'polyplot', 'eyes-brain', 'wisdeck', 'wiscount', 'wisjack', 'geoscout', 'georead', 'artifactory', 'td-draprincess', 'td-farmer', 'td-coral', 'td-night', 'pyraspike', 'pokadif', 'sciencetory', 'pokadif-arcade', 'pokadif-case'];
  let allRound = true;
  bigGames.forEach(g => {
    const p = g === 'maze' ? mazeProgressFor_(name) : levelProgressFor_(name, g);
    cleared[g] = p.unlocked; if (!p.tokens.length) allRound = false;
  });
  let record = false;
  RECORD_GAMES.forEach(g => gameRecords_(g, players).forEach(o => { if ((o.fast && o.fast.name === name) || (o.top && o.top.name === name)) record = true; }));
  return { cleared: cleared, allRound: allRound, record: record };
}
function titlesFor_(name, players, f) {
  f = f || featsFor_(name);
  const x = titleContext_(name, players);
  return TITLE_DEFS.filter(t => { try { return t.rule(f, x); } catch (e) { return false; } }).map(t => t.id);
}
function titleMeta_() { return TITLE_DEFS.map(t => ({ id: t.id, name: t.name, icon: t.icon, hint: t.hint })); }
// Adds one game's counts. Called inside the save lock. Returns new badges / titles to celebrate.
function recordFeats_(name, gameId, stats) {
  if (gameId === 'soul-bopper' && stats) bopperDaily_(name, stats);   // 🎁 Soul Bopper daily treasures
  if (gameId === 'polyplot' && stats) polyplotSave_(name, stats);
  if (gameId === 'eyes-brain' && stats) ebrDaily_(name, stats);   // 👀🧠 🎁 daily treasure counters   // ⬛ 📖 field journal + 🎁 daily counters
  if (gameId === 'georead' && stats) grDaily_(name, stats);   // 🔤 🎁 daily treasure counters
  if (gameId === 'geoscout' && stats) gsDaily_(name, stats);   // 🔢 🎁 daily treasure counters
  if (gameId === 'crackaword' && stats && stats.daily > 0) cwDaily_(name, stats);   // 🔐 cw-r3c 🌟 Daily Vault streak → stats.dailyStreak
  const defs = FEAT_DEFS[gameId];
  if (!defs || !stats) return { newBadges: [], newTitles: [] };
  const players = activePlayers_(listProfilesFull());
  const before = featsFor_(name), beforeTitles = titlesFor_(name, players, before);
  const sh = featsSheet_(), rows = featRows_(), stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  const after = JSON.parse(JSON.stringify(before)); after[gameId] = after[gameId] || {};
  const newBadges = [];
  Object.keys(stats).forEach(stat => {
    const d = defs[stat], n = Number(stats[stat]);
    if (!d || !(n > 0)) return;
    const old = featVal_(before, gameId, stat);
    const val = d.kind === 'max' ? Math.max(old, n) : d.kind === 'min' ? (old ? Math.min(old, n) : n) : old + n;
    if (val === old) return;
    after[gameId][stat] = val;
    const id = name + '|' + gameId + '|' + stat, row = rows.find(r => r.id === id);
    const values = [[id, name, gameId, stat, String(val), stamp]];
    if (row) sh.getRange(row.row, 1, 1, FEATS_WIDTH).setValues(values);
    else { const at = Math.max(1, rows.reduce((m, r) => Math.max(m, r.row), 1)) + 1; sh.getRange(at, 1, 1, FEATS_WIDTH).setNumberFormat('@').setValues(values); rows.push({ row: at, id: id, name: name, game: gameId, stat: stat, value: val }); }
    const t0 = tierOf_(d, old), t1 = tierOf_(d, val);
    if (t1 > t0 && !d.hidden) newBadges.push({ name: d.name, icon: d.icon, tier: t1, tierName: TIER_NAMES[t1 - 1], medal: TIER_ICONS[t1 - 1] });
  });
  FEATS_MEMO_ = null; SCORES_MEMO_ = null;
  const afterTitles = titlesFor_(name, players, featsFor_(name));
  const newTitles = TITLE_DEFS.filter(t => afterTitles.indexOf(t.id) !== -1 && beforeTitles.indexOf(t.id) === -1).map(t => ({ id: t.id, name: t.name, icon: t.icon }));
  return { newBadges: newBadges, newTitles: newTitles };
}
function safeRecordFeats_(name, gameId, stats) {
  if (stats && stats.games && typeof artMarkResult_ === 'function') { artMarkResult_(name, gameId); }   // 🏭 af-4: this result may drop a material
  try { return recordFeats_(name, gameId, stats); }
  catch (e) { console.error('Feats failed: ' + e.message); return { newBadges: [], newTitles: [], featError: String(e.message || e) }; }
}
// Counts from a game that didn't finish a level (a loss, a draw, giving up).
// 🃏 WisDeck deck per player: Settings Deck_<Name> = {cards: {id: {n: copies, lv: best quiz level}}, rack: [ids], side: [...], full: [cats], tot: {cat: cards}}
const WD_ID_ = /^wis[a-z]{2,12}:[a-z0-9-]{1,60}$/;
function wisDeck_(st, name) { const d = jsonSetting_(st, 'Deck_' + name, null); return d && typeof d === 'object' && d.cards ? d : { cards: {}, rack: [], side: [] }; }
// 🃏 "WisDeck Cards" tab: grown-ups fix or add cards (Thai text, values, powers). The tab wins over the built-in list; made on first use.
const WISCARD_TAB_ = 'WisDeck Cards';
const WISCARD_HEAD_ = ['Category (e.g. wisflag)', 'English name', 'Thai name', 'Picture (emoji / country code / formula)', 'Fact value (number)', 'Power 1-9 (empty = from the value)', 'Fun fact (English)', 'Fun fact (Thai)', 'Extra (country EN|TH …)', 'Hide (x)'];
function wisCardRows_() {
  const ss = ss_(); let sh = ss.getSheetByName(WISCARD_TAB_);
  if (!sh) { try { sh = ss.insertSheet(WISCARD_TAB_); sh.getRange(1, 1, 1, WISCARD_HEAD_.length).setValues([WISCARD_HEAD_]); sh.setFrozenRows(1); } catch (e) { return []; } return []; }
  const rows = sh.getDataRange().getValues().slice(1), out = [];
  rows.forEach(r => { const cat = String(r[0] || '').toLowerCase().replace(/[^a-z]/g, ''); const en = String(r[1] || '').trim(); if (!/^wis[a-z]{2,12}$/.test(cat) || !en) return;
    const o = { cat: cat, en: en.slice(0, 60) }; const put = (k, v, max) => { v = String(v == null ? '' : v).trim(); if (v) o[k] = v.slice(0, max); };
    put('th', r[2], 80); put('pic', r[3], 24); put('value', r[4], 30); put('power', r[5], 2); put('fact', r[6], 240); put('factTh', r[7], 300); put('extra', r[8], 80); if (/^(x|yes|y|1|true)$/i.test(String(r[9] || '').trim())) o.off = 1;
    out.push(o); });
  return out.slice(0, 2000);
}
// 📅 Daily deck: 5 questions a day, the same for the whole family (made on the page from the date); ONE try per player per day → Settings WisDaily
function wisDaily_() {
  const d = jsonSetting_(getSettings_(), 'WisDaily', {}) || {}, today = today_(), sc = d.date === today && d.scores ? d.scores : {};
  return { date: today, board: Object.keys(sc).map(k => ({ name: k, score: Number(sc[k].score) || 0, right: Number(sc[k].right) || 0 })).sort((a, b) => b.score - a.score || b.right - a.right) };
}
function safeGridDaily_(players) { try { return gridroneDaily_(players); } catch (e) { return null; } }   // 🎴 gr-30
function safeWisDaily_() { try { return wisDaily_(); } catch (e) { return null; } }
// 📖 WisStock on the Collection page: the card files are sent only when someone opens it (keeps Collection fast)
function getWisCardsData() {   // 📦 size-1: each part = its code (offline app) or {src, alt} (online) — the page runs both with UI.loadData
  return { a: remoteBody_('WisCards'), b: remoteBody_('WisCards2'), c: remoteBody_('WisCards3'), d: remoteBody_('WisCards4'), e: remoteBody_('WisCards5'), rows: wisCardRows_(),
    w: remoteBody_('WisWorld'), ws: remoteBody_('WisWorldShapes'), wg: remoteBody_('WisWorldGeo') };   // 🌐 wd2-g: + real lat/lon outlines for the WisLearn globe · 🌍 wd2-0: WisWorld 195 countries (+ 2 extras) + outlines — a page loads them only when it needs them (WisDeck wdWorld)
}
// 🎨 WisDeck drawn pictures, one part at a time ('' when there is no part i) — the page shows emoji until they arrive (wd-13)
// ✏️ iw-r15: ImaWord word stickers (Aowu's Gemini sheets), one sheet part at a time ('' when there is no part i) — the Ta-da card draws the mash until they arrive
function getImaWordStickers(i) { return remoteBody_('IwStick' + Math.max(1, Math.floor(Number(i) || 1))); }
function getGlobearthData(i) { return remoteBody_('GeData_' + Math.max(1, Math.floor(Number(i) || 1))); }   // 🌋 ge-r1: Globearth's map packs (relief, colours, Zirky)
// 🖼️ pic-1 (2026-12-18): the shared Picture Pool (PicPool kit) asks for ONE Gemini picture file by name — only the pool's files, read as data by the page.
//   Apps Script copy / 📲 offline app: the file's text · online (the file lives on the site): its js file(s) {src, alt, integrity} for the page to fetch.
function getPicPool(name) {
  const n = String(name || ''); if (!/^(IwStick\d{1,3}|Pic_[a-z0-9]{2,16}_\d{1,3}|GridroneIcons|GridroneStamps|AvateerFarmIcons)$/.test(n)) return '';   // Pic_<game>_<n> = PicKit packs (ng-wd2 §6)
  try { return HtmlService.createHtmlOutputFromFile(n).getContent(); } catch (e) {}
  const M = remoteMap_(), ps = (M.n[n] || []).filter(p => p[0] === 'js');
  return ps.length ? ps.map(p => ({ src: M.base + p[1], alt: M.cdn + p[1], integrity: p[2] })) : '';
}
// 🔊 snd-1: one family of real sounds for SfxKit (UISound.need) — the 📲 offline app's way; online the page has the site file's address already
function getSfxPack(fam) { return /^[a-z]{2,12}$/.test(String(fam || '')) ? remoteBody_('SfxPack_' + fam) : ''; }
// 🪵 3d-tex1: one part of the 3D kit's surface pictures (ThreeSurf) — the 📲 offline app's way; online the page has the site file's address already
function getSurfPack(k) { return /^(c|ga|gb)$/.test(String(k || '')) ? remoteBody_('SurfPic_' + k) : ''; }
function getWisArt(i) {
  const n = 'WisArt' + Math.max(1, Math.floor(Number(i) || 1));
  return remoteBody_(n);   // 📦 size-1: code (offline app) or {src, alt} (online); '' when there is no part i
}
function saveWisDaily(name, rec) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const r = rec || {}, today = today_(); if (r.date && r.date !== today) return { already: false, late: true, daily: wisDaily_() };
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let first = false;
  try {
    let d = jsonSetting_(getSettings_(), 'WisDaily', {}) || {}; if (d.date !== today || !d.scores) d = { date: today, scores: {} };
    if (!d.scores[name]) { d.scores[name] = { score: Math.max(0, Math.min(5000, Math.round(Number(r.score) || 0))), right: Math.max(0, Math.min(5, Math.floor(Number(r.right) || 0))) }; saveSetting_('WisDaily', JSON.stringify(d)); first = true;
      try { const dd = dailyRoom_(getSettings_(), name, today); dd.wdDaily = 1; saveSetting_('Daily_' + name, JSON.stringify(dd)); } catch (e) {} }
  } finally { lock.releaseLock(); }
  const out = { already: !first, daily: wisDaily_() };
  if (first) { out.feats = safeRecordFeats_(name, 'wisdeck', { daily: 1, right: Math.max(0, Math.min(5, Math.floor(Number(r.right) || 0))) }); if (Array.isArray(r.won) && r.won.length) out.deck = saveWisDeck(name, { won: r.won, lv: 1 }).deck; }
  return out;
}
// ⛳ nog-r3d 🌟 Nogshot Daily hole (pitch "Nogshot — nog-r3dp daily hole pitch.md"): Nog chalks ONE hole a day on his barn door — the SERVER day, so every phone gets the same hole.
// seed = days since 2026-01-01 (+1) · Sat + Sun = par 5 · Mon–Fri par 3 or 4 (seeded) — the same maths as NogshotDaily.html dayOf · board = Settings NogDaily {date, rows: {Name: {strokes, par, lvl}}}
// (first finished try only, wiped by the new day) · 🔥 Settings NogStreak_<Name> {last, run} (days in a row; alive while last = today or yesterday) · feats nogshot.daily (sum) + dailyStreak (max)
function nogDayOf_(day) { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(day || '')); if (!m) return null; const t = Date.UTC(+m[1], +m[2] - 1, +m[3]), seed = Math.round((t - Date.UTC(2026, 0, 1)) / 864e5) + 1, wd = new Date(t).getUTCDay();
  return { seed: seed, par: wd === 0 || wd === 6 ? 5 : ((seed * 2654435761) >>> 0) % 7 < 3 ? 3 : 4 }; }
function nogStreakNow_(st, name, today) { const s = jsonSetting_(st, 'NogStreak_' + name, null); if (!s || !s.last) return 0; return s.last === today || s.last === cwDayBefore_(today) ? Math.max(0, Number(s.run) || 0) : 0; }
function nogDaily_(players) {
  const st = getSettings_(), today = today_(), day = nogDayOf_(today), d = jsonSetting_(st, 'NogDaily', {}) || {}, rows = d.date === today && d.rows ? d.rows : {}, board = {}, streaks = {};
  (players || activePlayers_(listProfilesFull())).forEach(p => { const n = nogStreakNow_(st, p.Name, today); if (n) streaks[p.Name] = n; });
  Object.keys(rows).forEach(k => { const r = rows[k] || {}; board[k] = { strokes: Number(r.strokes) || 0, par: day.par, lvl: Number(r.lvl) || 0, streak: streaks[k] || 1 }; });
  return { date: today, seed: day.seed, par: day.par, board: board, streaks: streaks };
}
function saveNogDaily(name, rec) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const r = rec || {}, today = today_(); if (r.date && r.date !== today) return { first: false, late: true, daily: nogDaily_() };   // a hole from another day (played over midnight) = practice
  const strokes = Math.max(1, Math.min(20, Math.floor(Number(r.strokes) || 0))), lvl = Math.max(0, Math.min(5, Math.floor(Number(r.lvl) || 0)));
  if (!(Number(r.strokes) >= 1)) return { first: false, bad: true, daily: nogDaily_() };
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let first = false, run = 0;
  try {
    const st = getSettings_(); let d = jsonSetting_(st, 'NogDaily', {}) || {}; if (d.date !== today || !d.rows) d = { date: today, rows: {} };
    if (!d.rows[name]) { d.rows[name] = { strokes: strokes, par: nogDayOf_(today).par, lvl: lvl }; saveSetting_('NogDaily', JSON.stringify(d)); first = true;
      const s = jsonSetting_(st, 'NogStreak_' + name, null) || {}; run = s.last === today ? Number(s.run) || 1 : s.last === cwDayBefore_(today) ? (Number(s.run) || 0) + 1 : 1;
      saveSetting_('NogStreak_' + name, JSON.stringify({ last: today, run: run })); }
  } finally { lock.releaseLock(); }
  const out = { first: first, daily: nogDaily_() };
  if (first) out.feats = safeRecordFeats_(name, 'nogshot', { daily: 1, dailyStreak: run });
  return out;
}
// 🌟 fl-d1 Flingdom Daily ground (core plan §11 + §19, Aowu 2026-12-25 "Build it, weekend specials"): Flicky pins ONE notice a day — the SERVER day, so every phone gets the same event and wind.
// dthrow = today's event: Mon–Fri the four throws take turns (they shift one day a week) · Sat 🐎 one Ride Range run · Sun 🧪 one Siege Lab job · dend = one end of 3 arrows. Same maths as FlingdomDaily.html dayOf.
// board = Settings FlingDaily {date, throw: {Name: {v, lvl, st}}, end: {Name: {v, lvl, st, a: [[s, y, z] × 3]}}} (first try only, wiped by the new day) · 🔥 Settings FlingStreak_<Name> {last, run} (either daily keeps it)
// feats flingdom.daily / dthrow / dend (sum) + dailyStreak (max) · 🎁 goals Daily_<Name>.flThrow / .flEnd
const FLING_THROWS_ = ['javelin', 'shot', 'discus', 'hammer'], FLING_MAX_ = { javelin: 80, hammer: 80, discus: 80, shot: 30, mounted: 60, siegelab: 15 };
function flingDayOf_(day) { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(day || '')); if (!m) return null; const t = Date.UTC(+m[1], +m[2] - 1, +m[3]), n = Math.round((t - Date.UTC(2026, 0, 5)) / 864e5), wd = new Date(t).getUTCDay();
  return { n: n, seed: n + 400, ev: wd === 6 ? 'mounted' : wd === 0 ? 'siegelab' : FLING_THROWS_[(((Math.floor(n / 7) * 5 + wd - 1) % 4) + 4) % 4] }; }
function flingStreakNow_(st, name, today) { const s = jsonSetting_(st, 'FlingStreak_' + name, null); if (!s || !s.last) return 0; return s.last === today || s.last === cwDayBefore_(today) ? Math.max(0, Number(s.run) || 0) : 0; }
function flingDaily_(players) {
  const st = getSettings_(), today = today_(), d = jsonSetting_(st, 'FlingDaily', {}) || {}, live = d.date === today, streaks = {}, end = {};
  (players || activePlayers_(listProfilesFull())).forEach(p => { const n = flingStreakNow_(st, p.Name, today); if (n) streaks[p.Name] = n; });
  const E = (live && d.end) || {}; Object.keys(E).forEach(k => { const r = E[k]; end[k] = { v: r.v, lvl: r.lvl, st: r.st, a: (r.a || []).map(a => ({ s: a[0], y: a[1], z: a[2] })) }; });
  return { date: today, throw: { rows: (live && d.throw) || {} }, end: { rows: end }, streaks: streaks };
}
function getFlingDaily() { return flingDaily_(); }   // the page asks again when the Daily ground opens (a new day, or somebody else's new plank)
function saveFlingDaily(name, rec) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const r = rec || {}, today = today_(), kind = r.kind === 'dend' ? 'end' : r.kind === 'dthrow' ? 'throw' : ''; if (!kind) return { first: false, bad: true, daily: flingDaily_() };
  if (r.date !== today) return { first: false, late: true, daily: flingDaily_() };   // thrown over midnight or sent late = practice
  const num = (x, lo, hi) => Math.max(lo, Math.min(hi, Number(x) || 0)), int = (x, lo, hi) => Math.floor(num(x, lo, hi)), r2 = x => Math.round(x * 100) / 100;
  const row = { v: 0, lvl: int(r.lvl, 0, 5), st: int(r.st, 0, 3) };
  if (kind === 'end') { row.a = (Array.isArray(r.a) ? r.a : []).slice(0, 3).map(a => [int(a && a.s, 0, 10), r2(num(a && a.y, -2, 2)), r2(num(a && a.z, -2, 2))]); if (!row.a.length) return { first: false, bad: true, daily: flingDaily_() }; row.v = row.a.reduce((t, a) => t + a[0], 0); }
  else row.v = Math.round(num(r.v, 0, FLING_MAX_[flingDayOf_(today).ev]) * 10) / 10;   // one decimal, so the sum on the notice is the sum of the numbers a child sees
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let first = false, run = 0;
  try {
    const st = getSettings_(); let d = jsonSetting_(st, 'FlingDaily', {}) || {}; if (d.date !== today) d = { date: today }; d.throw = d.throw || {}; d.end = d.end || {};
    if (!d[kind][name]) { d[kind][name] = row; saveSetting_('FlingDaily', JSON.stringify(d)); first = true;
      const s = jsonSetting_(st, 'FlingStreak_' + name, null) || {}; run = s.last === today ? Number(s.run) || 1 : s.last === cwDayBefore_(today) ? (Number(s.run) || 0) + 1 : 1;
      if (s.last !== today) saveSetting_('FlingStreak_' + name, JSON.stringify({ last: today, run: run }));
      try { const dd = dailyRoom_(getSettings_(), name, today); dd[kind === 'end' ? 'flEnd' : 'flThrow'] = 1; saveSetting_('Daily_' + name, JSON.stringify(dd)); } catch (e) { console.error('fling goal: ' + e.message); } }
  } finally { lock.releaseLock(); }
  const out = { first: first, daily: flingDaily_() };
  if (first) out.feats = safeRecordFeats_(name, 'flingdom', { daily: 1, dthrow: kind === 'throw' ? 1 : 0, dend: kind === 'end' ? 1 : 0, dailyStreak: run });
  return out;
}
// 🗺️ td-r3 Treasode: today's house. The SERVER day makes the seed (TreasodeEngine.dailySeed in the page), so the whole family gets the same house, everybody on their own level.
// board = Settings TreasodeDaily {date, rows: {Name: {st, lvl}}} (best stars of the day stay, wiped by the new day)
function getTreasodeDaily() { const today = today_(), d = jsonSetting_(getSettings_(), 'TreasodeDaily', {}) || {}; return { date: today, rows: d.date === today && d.rows ? d.rows : {} }; }
function saveTreasodeDaily(name, rec) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const r = rec || {}, today = today_(); if (r.date !== today) return { first: false, late: true, daily: getTreasodeDaily() };   // a house of another day (played over midnight) = practice
  const st = Math.floor(Number(r.st) || 0), lvl = Math.max(0, Math.min(2, Math.floor(Number(r.lvl) || 0))); if (!(st >= 1 && st <= 3)) return { first: false, bad: true, daily: getTreasodeDaily() };
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let first = false;
  try { let d = jsonSetting_(getSettings_(), 'TreasodeDaily', {}) || {}; if (d.date !== today || !d.rows) d = { date: today, rows: {} }; const was = d.rows[name]; first = !was;
    if (!was || st > was.st || (st === was.st && lvl > was.lvl)) { d.rows[name] = { st: st, lvl: lvl }; saveSetting_('TreasodeDaily', JSON.stringify(d)); } }
  finally { lock.releaseLock(); }
  return { first: first, daily: getTreasodeDaily() };
}
// 🧩 pb-r4a 📬 Boxstery Daily = Tock's morning parcel (pitch "Puzzle Box — pb-r4p …"): ONE box a day for the family, the SERVER day (every phone the same box).
// seed = hash of the date · season = day number % 4 (🍂 wood-cube · ❄️ brass · 🌸 marble · ☀️ star) · each kid plays it at their own top level · board = Settings BoxDaily {date, rows: {Name: {secs, wrong, hints, lvl}}}
// (first cleared try only, wiped by the new day) · 🔥 Settings BoxStreak_<Name> {last, run} · feats boxstery.daily (sum) + dailyStreak (max)
const BOX_DAILY_SEASONS_ = ['wood-cube', 'brass', 'marble', 'star'];
function boxDayOf_(day) { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(day || '')); if (!m) return null; const n = Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(2026, 0, 1)) / 864e5);
  let h = 2166136261; String('boxstery|' + day).split('').forEach(c => { h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; });
  return { seed: (h % 2000000000) + 1, box: BOX_DAILY_SEASONS_[((n % 4) + 4) % 4] }; }
function boxStreakNow_(st, name, today) { const s = jsonSetting_(st, 'BoxStreak_' + name, null); if (!s || !s.last) return 0; return s.last === today || s.last === cwDayBefore_(today) ? Math.max(0, Number(s.run) || 0) : 0; }
function boxDaily_(players) {
  const st = getSettings_(), today = today_(), day = boxDayOf_(today), d = jsonSetting_(st, 'BoxDaily', {}) || {}, rows = d.date === today && d.rows ? d.rows : {}, board = {}, streaks = {};
  (players || activePlayers_(listProfilesFull())).forEach(p => { const n = boxStreakNow_(st, p.Name, today); if (n) streaks[p.Name] = n; });
  Object.keys(rows).forEach(k => { const r = rows[k] || {}; board[k] = { secs: Number(r.secs) || 0, wrong: Number(r.wrong) || 0, hints: Number(r.hints) || 0, lvl: Number(r.lvl) || 0, streak: streaks[k] || 1 }; });
  return { date: today, seed: day.seed, box: day.box, board: board, streaks: streaks };
}
function saveBoxDaily(name, rec) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const r = rec || {}, today = today_(); if (r.date && r.date !== today) return { first: false, late: true, daily: boxDaily_() };   // a parcel from another day (played over midnight) = practice
  const secs = Math.max(1, Math.min(36000, Math.floor(Number(r.secs) || 0))), num = (v, hi) => Math.max(0, Math.min(hi, Math.floor(Number(v) || 0)));
  if (!(Number(r.secs) >= 1) || !r.cleared) return { first: false, bad: true, daily: boxDaily_() };
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let first = false, run = 0;
  try {
    const st = getSettings_(); let d = jsonSetting_(st, 'BoxDaily', {}) || {}; if (d.date !== today || !d.rows) d = { date: today, rows: {} };
    if (!d.rows[name]) { d.rows[name] = { secs: secs, wrong: num(r.wrong, 999), hints: num(r.hints, 99), lvl: num(r.lvl, 5) }; saveSetting_('BoxDaily', JSON.stringify(d)); first = true;
      const s = jsonSetting_(st, 'BoxStreak_' + name, null) || {}; run = s.last === today ? Number(s.run) || 1 : s.last === cwDayBefore_(today) ? (Number(s.run) || 0) + 1 : 1;
      saveSetting_('BoxStreak_' + name, JSON.stringify({ last: today, run: run })); }
  } finally { lock.releaseLock(); }
  const out = { first: first, daily: boxDaily_() };
  if (first) out.feats = safeRecordFeats_(name, 'boxstery', { daily: 1, dailyStreak: run });
  return out;
}
// ⛳ nog-r4a 🎯 Nogshot Range (pitch "Nogshot — nog-r4p range pitch.md"): Nog's hay field · best points per basket (10 · 20 · 30 balls) in Settings NogRange_<Name> {10, 20, 30}
// feats nogshot.rangeBest (max, points per 10 balls) · rangeHearts (sum ⭐ hearts) · knotCalls (sum 🔔 calls hit). Range keeps out of Scores (levels unlock from holes only).
const NOG_RANGE_SIZES_ = [10, 20, 30], NOG_RANGE_MAX_ = 280;   // 140 (the 145 m heart) × 2 (Nog's call) = the most one ball can score
function nogRange_(players) { const st = getSettings_(), out = {};
  (players || activePlayers_(listProfilesFull())).forEach(p => { const b = jsonSetting_(st, 'NogRange_' + p.Name, null); if (b && typeof b === 'object') { const o = {}; NOG_RANGE_SIZES_.forEach(n => { if (Number(b[n]) > 0) o[n] = Number(b[n]); }); out[p.Name] = o; } });
  return out; }
function saveNogRange(name, rec) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const r = rec || {}, size = Number(r.size); if (NOG_RANGE_SIZES_.indexOf(size) < 0) return { bad: true };
  const pts = Math.max(0, Math.min(size * NOG_RANGE_MAX_, Math.floor(Number(r.pts) || 0))), hearts = Math.max(0, Math.min(size, Math.floor(Number(r.hearts) || 0))), calls = Math.max(0, Math.min(Math.floor(size / 5), Math.floor(Number(r.calls) || 0)));
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let best, isBest = false;
  try { const st = getSettings_(); best = jsonSetting_(st, 'NogRange_' + name, {}) || {}; if (pts > (Number(best[size]) || 0)) { best[size] = pts; isBest = true; saveSetting_('NogRange_' + name, JSON.stringify(best)); } }
  finally { lock.releaseLock(); }
  const feats = safeRecordFeats_(name, 'nogshot', { rangeBest: Math.round(pts * 10 / size), rangeHearts: hearts, knotCalls: calls });
  return { best: best, isBest: isBest, feats: feats };
}
// ⛳ nog-r5b 🦝 Swipe's challenge (pitch "Nogshot — nog-r5p Swipe pitch.md" §4): beat Swipe on his hole (Creek Willow) → he gives a 🚩 flag back (one per Journey world, 7 in all; the Meadow = 'meadow').
// Settings NogSwipe_<Name> {beaten: [world ids], best (fewest strokes on Creek Willow), wins, plays} · feat nogshot.swipeBeaten (max = flags back). Stays out of Scores.
const NOG_SWIPE_WORLDS_ = ['meadow'];
function nogSwipeOf_(st, name) { const d = jsonSetting_(st, 'NogSwipe_' + name, null) || {}, b = (Array.isArray(d.beaten) ? d.beaten : []).filter(w => NOG_SWIPE_WORLDS_.indexOf(w) >= 0);
  return { beaten: b, best: Math.max(0, Number(d.best) || 0), wins: Math.max(0, Number(d.wins) || 0), plays: Math.max(0, Number(d.plays) || 0) }; }
function nogSwipe_(players) { const st = getSettings_(), out = {};
  (players || activePlayers_(listProfilesFull())).forEach(p => { const d = nogSwipeOf_(st, p.Name); if (d.plays || d.wins) out[p.Name] = { beaten: d.beaten.length, best: d.best, wins: d.wins }; });
  return out; }
function saveNogSwipe(name, rec) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const r = rec || {}, strokes = Math.floor(Number(r.strokes) || 0), won = r.won === true, world = NOG_SWIPE_WORLDS_.indexOf(r.world) >= 0 ? r.world : 'meadow';
  if (strokes < 1) return { bad: true };
  const n = Math.min(40, strokes), lock = LockService.getScriptLock(); lock.waitLock(10000); let d, first = false;
  try { d = nogSwipeOf_(getSettings_(), name); d.plays++; if (won) { d.wins++; if (d.beaten.indexOf(world) < 0) { d.beaten.push(world); first = true; } } d.best = d.best ? Math.min(d.best, n) : n;
    saveSetting_('NogSwipe_' + name, JSON.stringify(d)); }
  finally { lock.releaseLock(); }
  const feats = won ? safeRecordFeats_(name, 'nogshot', { swipeBeaten: d.beaten.length }) : null;
  return { swipe: { beaten: d.beaten.length, best: d.best, wins: d.wins }, first: first, feats: feats };
}
// ⛳ nog-cup1 🏆 the Golden Tee (golf's Tournament, page part Nogshot_cup): Settings NogCup_<Name> {plays, wins, best: {level: best place}, low: {level: fewest strokes against par}} · feats nogshot.cupWins (sum) · cupPodiums (sum).
// The strokes themselves go through saveLevelResult like every round; here only the trophies are kept.
const NOG_CUP_LEVELS_ = ['basic', 'beginner', 'intermediate', 'hard', 'extreme', 'hardcore'];
function nogCupOf_(st, name) { const d = jsonSetting_(st, 'NogCup_' + name, null) || {}, best = {}, low = {};
  NOG_CUP_LEVELS_.forEach(k => { const b = Math.floor(Number((d.best || {})[k]) || 0); if (b >= 1 && b <= 15) best[k] = b; const n = (d.low || {})[k]; if (n != null && isFinite(Number(n))) low[k] = Math.round(Number(n)); });
  return { plays: Math.max(0, Number(d.plays) || 0), wins: Math.max(0, Number(d.wins) || 0), best: best, low: low }; }
function nogCup_(players) { const st = getSettings_(), out = {};
  (players || activePlayers_(listProfilesFull())).forEach(p => { const d = nogCupOf_(st, p.Name); if (d.plays) out[p.Name] = d; });
  return out; }
function saveNogCup(name, rec) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const r = rec || {}, place = Math.floor(Number(r.place) || 0), lvl = String(r.lvl || ''), to = Math.round(Number(r.to));
  if (place < 1 || place > 15 || NOG_CUP_LEVELS_.indexOf(lvl) < 0 || !isFinite(to) || to < -27 || to > 120) return { bad: true };
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let d;
  try { d = nogCupOf_(getSettings_(), name); d.plays++; if (place === 1) d.wins++; d.best[lvl] = d.best[lvl] ? Math.min(d.best[lvl], place) : place; if (r.help !== true) d.low[lvl] = d.low[lvl] == null ? to : Math.min(d.low[lvl], to);
    saveSetting_('NogCup_' + name, JSON.stringify(d)); }
  finally { lock.releaseLock(); }
  const feats = place <= 3 ? safeRecordFeats_(name, 'nogshot', { cupWins: place === 1 ? 1 : 0, cupPodiums: 1 }) : null;
  return { cup: d, feats: feats };
}
// ⛳ nog-r6a 🥏 + ⚽ the "more ways" (pitch "Nogshot — nog-r6p disc + soccer golf pitch.md" §7, ⭐ pick 5: their own best, golf's record board stays golf).
// Settings NogWays_<Name> {disc: {best: {1, 3, 9: fewest throws}, under: {1, 3, 9: best vs par}, plays, aces}, kick: {…, curls}} · feats nogshot.discAces · curlGoals · kickWins (sums). Stays out of Scores.
const NOG_WAYS_ = ['disc', 'kick'], NOG_WAY_SIZES_ = [1, 3, 9];
function nogWayOf_(d) { const o = d && typeof d === 'object' ? d : {}, best = {}, under = {}; NOG_WAY_SIZES_.forEach(n => { if (o.best && Number(o.best[n]) > 0) best[n] = Number(o.best[n]); if (o.under && o.under[n] != null && isFinite(Number(o.under[n]))) under[n] = Number(o.under[n]); });
  return { best: best, under: under, plays: Math.max(0, Number(o.plays) || 0), aces: Math.max(0, Number(o.aces) || 0), curls: Math.max(0, Number(o.curls) || 0) }; }
function nogWays_(players) { const st = getSettings_(), out = {};
  (players || activePlayers_(listProfilesFull())).forEach(p => { const d = jsonSetting_(st, 'NogWays_' + p.Name, null); if (d && typeof d === 'object') { const o = {}; NOG_WAYS_.forEach(w => { if (d[w]) o[w] = nogWayOf_(d[w]); }); out[p.Name] = o; } });
  return out; }
function saveNogWay(name, rec) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const r = rec || {}, way = NOG_WAYS_.indexOf(r.way) >= 0 ? r.way : null, holes = Number(r.holes);
  if (!way || NOG_WAY_SIZES_.indexOf(holes) < 0) return { bad: true };
  const strokes = Math.floor(Number(r.strokes) || 0), par = Math.floor(Number(r.par) || 0);
  if (strokes < holes || strokes > holes * 12 || par < holes * 3 || par > holes * 5) return { bad: true };   // a hole = 1 … 12 throws (cap + 1), par 3 … 5
  const aces = Math.max(0, Math.min(holes, Math.floor(Number(r.aces) || 0))), curls = Math.max(0, Math.min(holes, Math.floor(Number(r.curls) || 0)));
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let all, w, isBest = false;
  try { all = jsonSetting_(getSettings_(), 'NogWays_' + name, {}) || {}; w = nogWayOf_(all[way]); w.plays++; w.aces += aces; w.curls += curls;
    if (!w.best[holes] || strokes < w.best[holes]) { w.best[holes] = strokes; isBest = true; }
    const u = strokes - par; if (w.under[holes] == null || u < w.under[holes]) w.under[holes] = u;
    all[way] = w; saveSetting_('NogWays_' + name, JSON.stringify(all)); }
  finally { lock.releaseLock(); }
  const won = way === 'kick' && holes >= 3 && strokes <= par, f = {}; if (way === 'disc' && aces) f.discAces = aces; if (way === 'kick' && curls) f.curlGoals = curls; if (won) f.kickWins = 1;   // ⚽ nog-r6b: 🎀 a rosette = par or better over 3 or 9 holes
  const feats = Object.keys(f).length ? safeRecordFeats_(name, 'nogshot', f) : null;
  return { way: way, rec: w, isBest: isBest, feats: feats };
}
function saveWisDeck(name, d) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  d = d || {}; const lv = Math.max(0, Math.min(5, Math.floor(Number(d.lv)) || 0)), won = (Array.isArray(d.won) ? d.won : []).slice(0, 60).map(String).filter(id => WD_ID_.test(id));
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let deck;
  try {
    deck = wisDeck_(getSettings_(), name);
    won.forEach(id => { const c = deck.cards[id] || (deck.cards[id] = { n: 0, lv: 0 }); c.n = Math.min(999, (Number(c.n) || 0) + 1); c.lv = Math.max(Number(c.lv) || 0, lv); });
    if (Array.isArray(d.full)) deck.full = d.full.map(String).filter(k => /^wis[a-z]{2,12}$/.test(k)).slice(0, 60);
    if (d.tot && typeof d.tot === 'object') { deck.tot = deck.tot || {}; Object.keys(d.tot).forEach(k => { if (/^wis[a-z]{2,12}$/.test(k)) deck.tot[k] = Math.max(0, Math.min(500, Math.floor(Number(d.tot[k])) || 0)); }); }
    if (Array.isArray(d.rack)) deck.rack = d.rack.map(String).filter(id => WD_ID_.test(id) && deck.cards[id]).slice(0, 10);
    if (Array.isArray(d.side)) deck.side = d.side.filter(x => x && WD_ID_.test(String(x.id)) && deck.cards[x.id]).slice(0, 3).map(x => ({ id: String(x.id), sign: x.sign < 0 ? -1 : 1 }));
    saveSetting_('Deck_' + name, JSON.stringify(deck));
  } finally { lock.releaseLock(); }
  if (won.length) { try { const d2 = dailyRoom_(getSettings_(), name, today_()); d2.wdCards = (d2.wdCards || 0) + won.length; saveSetting_('Daily_' + name, JSON.stringify(d2)); } catch (e) { console.error('wisdeck daily: ' + e.message); } }   // 🎁 daily treasure counter
  const cosmic = Object.keys(deck.cards).filter(id => (Number(deck.cards[id].n) || 0) - 1 >= 15).length;
  const st = {}; if (won.length) st.cards = won.length; st.fullCats = (deck.full || []).length; if (cosmic) st.cosmic = cosmic;
  return { deck: deck, feats: safeRecordFeats_(name, 'wisdeck', st) };
}
function saveFeats(name, gameId, stats) {
  if (!name || !FEAT_DEFS[gameId]) throw new Error('Bad feats.');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { snakeDaily_(name, gameId, stats); return safeRecordFeats_(name, gameId, stats); } finally { lock.releaseLock(); }
}
// 📏 s1: PP_THEMES_ · SNAKE_WORLDS_ · SNAKE_GAMES_ + their hidden FEAT_DEFS rows → GameData.gs (moved word for word with its comment).
function snakeFeat_(f, stat, kind) { const v = SNAKE_GAMES_.map(g => featVal_(f, g, stat)); return kind === 'max' ? Math.max.apply(null, v) : v.reduce((a, b) => a + b, 0); }
// 📏 s1: SNAKE_STEP_RULES_ · SNAKE_STEP_HOW_ · SNAKE_TYPE_RULES_ → GameData.gs (moved word for word with its comment).
function snakeSkinsFor_(f) {
  const worlds = {}; let best = 0;
  SNAKE_WORLDS_.forEach(w => { const steps = SNAKE_STEP_RULES_.map((r, i) => !!r(f, w)); worlds[w] = steps.map((ok, i) => ok ? i : -1).filter(i => i >= 0); best = Math.max(best, worlds[w].length); });
  return { worlds: worlds, types: SNAKE_TYPE_RULES_.filter(t => t[2](f)).map(t => t[0]), best: best };
}
// 🐍 daily counters (Daily_<Name>): food, pops, best land % today
function snakeDaily_(name, gameId, stats) {
  if (SNAKE_GAMES_.indexOf(gameId) < 0 || !stats) return;
  try { const d = dailyRoom_(getSettings_(), name, today_()); d.snakeFood = (d.snakeFood || 0) + (Number(stats.eaten) || 0); d.snakePop = (d.snakePop || 0) + (Number(stats.popped) || 0); d.snakeLand = Math.max(d.snakeLand || 0, Number(stats.land) || 0); saveSetting_('Daily_' + name, JSON.stringify(d)); } catch (e) {}
}
// The Title a player shows under their name ('' = none).
function savePlayerTitle(name, titleId, pin) {
  if (!name) throw new Error('Pick a player first.');
  checkPlayerPin_(name, pin);   // only the player (their PIN) can change their title
  const players = activePlayers_(listProfilesFull());
  if (titleId && titlesFor_(name, players).indexOf(titleId) === -1) throw new Error('That title is still locked.');
  saveSettings({ ['Title_' + name]: titleId || '' });
  return { title: titleId || '' };
}
// 🏠 fh-1: the player's house (FourHouses.html). A player chooses once with their PIN; a grown-up can move them in Admin.
const HOUSES_ = ['albahorn', 'vulpemist', 'igniswing', 'undatide'];
function saveHouse(name, house, pin) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  if (HOUSES_.indexOf(house) < 0) throw new Error('Pick one of the four houses.');
  checkPlayerPin_(name, pin);
  const now = getSettings_()['House_' + name];
  if (HOUSES_.indexOf(now) >= 0) return { house: now };   // already moved in (maybe on another device): that house stays
  saveSetting_('House_' + name, house);
  return { house: house };
}
function moveHouse(name, house, adminPin) {   // '' = back on the road, the four questions come again
  if (!verifyAdminPin(adminPin)) throw new Error('The grown-up PIN is not right.');
  if (!name || !listProfilesFull().some(p => p.Name === name)) throw new Error('Pick a player first.');
  if (house && HOUSES_.indexOf(house) < 0) throw new Error('Pick one of the four houses.');
  saveSetting_('House_' + name, house || '');
  return { house: house || '' };
}
// For the Dashboard / Achievements: every active player's chosen + unlocked titles and badges.
function titlesData_(players) {
  const settings = getSettings_(), out = {};
  players.forEach(p => {
    const f = featsFor_(p.Name), unlocked = titlesFor_(p.Name, players, f);
    let chosen = settings['Title_' + p.Name] || '';
    if (chosen && unlocked.indexOf(chosen) === -1) chosen = '';
    out[p.Name] = { chosen: chosen, unlocked: unlocked, badges: featBadges_(f).filter(b => b.tier > 0) };
  });
  return { players: out, meta: titleMeta_() };
}

/* ============ FAMILY ROOM (avatars) ============ */
// Each player's avatar is saved in Settings as Avatar_<Name> (small JSON of option numbers + equipped items);
// the room they last picked as Room_<Name>. Base options are free; the extra skins / hair styles /
// colour schemes past the base range, and every equipped item, must be unlocked (checked here, on save).
// hairColor 18 (10 more 2026-11-02), hl = highlights (6), hlColor 18, outfit 10 free (+10 'fashion' sets), oc2 = second clothes colour (0 = auto + 24).
const AVATAR_OPTS = { skin: 6, hair: 7, hairColor: 18, hl: 6, hlColor: 18, outfit: 10, outfitColor: 10, oc2: 25, acc: 21 };
const AVATAR_EXTRA = { skin: 'skins', hair: 'hairstyles', outfit: 'fashion', outfitColor: 'colours' };
const HEX_ = /^#[0-9a-f]{6}$/i;   // indexes past the base range come from these lines
const ROOM_KEYS = ['jungle', 'house', 'space', 'fantasy', 'concert'];
const EQUIP_SLOTS = ['costume', 'hand', 'back', 'pet', 'ride', 'trail', 'neck', 'joy'];   // 🕹️ sk-1: 'joy' = the joystick skin you wear in every game

/* ---------- ITEM LINES ----------
   A line is a set of looks (steps) for one slot. Every "way" the player completes adds one step
   (up to the number of steps), so getting the same item again evolves it.
   Adding an item later = adding a line (or a step + a way) here. */
// 📏 s1: W_ → GameData.gs (moved word for word).
// 📏 s1: ITEM_LINES → GameData.gs (moved word for word).
/* ---------- ADVENTURE MILES 🐾 + RIDE-ONS ----------
   Miles are counted from what the player already did (nothing to keep in sync):
     every cleared level: Basic 1 · Junior 2 · Intermediate 3 · Hard 4 · Extreme 5 (Hardcore 8) + 1 per star,
     every mini-game stage opened +1, Turbo +1 per km driven, Hopper +1 per 50 rows hopped, each daily treasure +3,
     + extra miles written to the Miles tab with addMiles_() (for other parts of the app later).
   Ride-ons unlock at rising mile goals; four special ones can also be won in their own game first. */
// 📏 s1: RIDE_ONS → GameData.gs (moved word for word).
// 📏 s1: ITEM_LINES.push({ id: 'rideon' }) → GameData.gs (moved word for word).
function milesFor_(name, x) {
  const from = { levels: 0, mini: 0, turbo: 0, hopper: 0, snake: 0, daily: 0, extra: 0 };
  scoreRows_().forEach(r => { if (r.name !== name || !(r.stars > 0) || !(r.level >= 0)) return; from.levels += (r.level >= 5 ? 8 : r.level + 1) + Math.min(3, r.stars); });
  Object.keys(x.mini || {}).forEach(g => { from.mini += Number(x.mini[g]) || 0; });
  from.turbo = Math.floor(featVal_(x.f, 'turbo', 'metres') / 1000);
  from.hopper = Math.floor(featVal_(x.f, 'hopper', 'rows') / 50);
  from.snake = Math.floor(snakeFeat_(x.f, 'eaten') / 60 + snakeFeat_(x.f, 'longest', 'max') / 15);   // 🐍 Snakize: food + snake length as distance
  wardrobeRows_().forEach(r => { if (r.name === name && String(r.source).indexOf('daily:') === 0) from.daily += 3; });
  from.extra = milesLedger_()[name] || 0;
  from.event = typeof eventMilesBonus_ === 'function' ? eventMilesBonus_(name) : 0;   // 🎪 b5c: ⚡ ×2 miles in the STEAM week's featured game (counted)
  return { total: from.levels + from.mini + from.turbo + from.hopper + from.snake + from.daily + from.extra + from.event, from: from };
}
function milesOf_(name) { const players = activePlayers_(listProfilesFull()); return milesFor_(name, itemContext_(name, players)).total; }

/* ---------- Miles tab: extra Adventure miles given by other parts of the app (generic ledger) ---------- */
const MILES_TAB = 'Miles';
const MILES_HEADERS = [
  ['Date', 'date', 'yyyy-MM-dd HH:mm'],
  ['Player', 'name', 'Name exactly as on the Profiles tab'],
  ['Miles', 'miles', 'How many Adventure miles (whole number)'],
  ['Reason', 'reason', 'Why (shown to nobody, for you)'],
];
let MILES_MEMO_ = null;
function milesLedger_() {
  if (MILES_MEMO_ && MILES_MEMO_.ss === ss_()) return MILES_MEMO_.sum;
  const sh = ss_().getSheetByName(MILES_TAB), sum = {};
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, MILES_HEADERS.length).getValues().forEach(r => { const n = String(r[1]).trim(), m = Math.floor(Number(r[2])); if (n && m) sum[n] = (sum[n] || 0) + m; });
  MILES_MEMO_ = { ss: ss_(), sum: sum };
  return sum;
}
// 🎨 extra number looks owned = max(item line 'numberskin' steps, GeoScout Journey chapters done) — GeoScout AND Algebros unlock them (gs-4)
function numberSkinsOwned_(players) {
  const all = activePlayers_(listProfilesFull()), j = geoJourneyData_(players), out = {};
  players.forEach(p => { let n = 0; try { n = itemsFor_(p.Name, all).owned.numberskin || 0; } catch (e) { n = 0; } out[p.Name] = Math.min(6, Math.max(n, Number(j[p.Name]) || 0)); });
  return out;
}
// ⛳ nog-r3a 🗂️ Nogshot clubs (pitch nog-r3p §3 + §6): owned = worked out from the feats (+ Scores for the 🥉🥈🥇 Meadow sets), never stored, so a club can't be lost.
// The 🎒 bag = Settings NogBag_<Name> {bag: {driver, wood, iron, wedge, putter, pie, plate, lid, golf, kick}, seen: {id: true | unwrap time}} — a club not owned falls back to the starter ('').
const NOG_CLUBS_ = [{ id: 'blast', kind: 'driver', feat: 'powerShots', need: 10 }, { id: 'eagle', kind: 'wood', feat: 'eagles', need: 1 }, { id: 'spin', kind: 'iron', feat: 'backspinGreens', need: 20 },
  { id: 'hay', kind: 'wedge', feat: 'loops', need: 1 }, { id: 'sure', kind: 'putter', feat: 'longPutt', need: 6 }];
const NOG_SETS_ = [{ id: 'bronze', lvl: 1 }, { id: 'silver', lvl: 2 }, { id: 'gold', lvl: 3 }];   // finish (⭐⭐ = cleared) the 🚩 Meadow Loop on 🐣 / 🔦 / ⚡ or higher
const NOG_KINDS_ = ['driver', 'wood', 'iron', 'wedge', 'putter'];
// 🎒 nog-cb3 (Aowu 2026-12-13 19:22 "add disc bag and ball bag too"): earned discs + balls (looks), worked out like the clubs · disc feats discNine / discPlays come from NogWays_<Name>.disc
const NOG_GEAR_ = [{ id: 'apple', kind: 'pie', feat: 'discAces', need: 1 }, { id: 'blossom', kind: 'plate', feat: 'discNine', need: 1 }, { id: 'honey', kind: 'lid', feat: 'discPlays', need: 3 },
  { id: 'egg', kind: 'golf', feat: 'rangeHearts', need: 10 }, { id: 'stash', kind: 'golf', feat: 'swipeBeaten', need: 1 }, { id: 'star', kind: 'golf', feat: 'dailyStreak', need: 7 }, { id: 'rosette', kind: 'kick', feat: 'kickWins', need: 1 }];
const NOG_GEAR_KINDS_ = ['pie', 'plate', 'lid', 'golf', 'kick'];
const nogSeenOf_ = v => (typeof v === 'number' && isFinite(v) && v > 0) ? Math.round(v) : true;   // 🆕 seen = the time it was unwrapped (the Club House sorts newest first) · old saves keep true
// 🎭 nog-ch5: worn = the tee characters this player has been ({mech: true}), kept beside the bag; the Club House hangs their costumes on the rail
const nogWornOf_ = w => { const o = {}; Object.keys(w || {}).filter(k => /^[a-z]{2,12}$/.test(k)).slice(0, 60).forEach(k => { o[k] = true; }); return o; };
function saveNogWorn(name, k) {
  name = String(name || '').trim(); k = String(k || ''); if (!/^[a-z]{2,12}$/.test(k) || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) return { ok: false, err: 'no player' };
  const d = jsonSetting_(getSettings_(), 'NogBag_' + name, {}) || {}, w = nogWornOf_(d.worn); if (!w[k]) { w[k] = true; saveSetting_('NogBag_' + name, JSON.stringify({ bag: d.bag || {}, seen: d.seen || {}, worn: nogWornOf_(w) })); }
  return { ok: true, worn: w };
}
function nogClubsFor_(name, st) {
  const f = {}; featRows_().forEach(r => { if (r.name === name && r.game === 'nogshot') f[r.stat] = Number(r.value) || 0; });
  const owned = {}, progress = {};
  NOG_CLUBS_.forEach(c => { progress[c.feat] = f[c.feat] || 0; if ((f[c.feat] || 0) >= c.need) owned[c.id] = true; });
  let top = -1; scoreRows_().forEach(r => { if (r.name === name && r.game === 'nogshot' && r.stars >= 2 && /Meadow Loop/.test(r.theme)) top = Math.max(top, r.level); });
  if ((f.loops || 0) >= 1) NOG_SETS_.forEach(s => { if (top >= s.lvl) owned[s.id] = true; });
  progress.loopTop = top;
  let way = {}; try { way = nogWayOf_((jsonSetting_(st || getSettings_(), 'NogWays_' + name, {}) || {}).disc); } catch (e) { way = {}; }
  f.discNine = way.best && way.best[9] ? 1 : 0; f.discPlays = Number(way.plays) || 0;
  NOG_GEAR_.forEach(c => { progress[c.feat] = f[c.feat] || 0; if ((f[c.feat] || 0) >= c.need) owned[c.id] = true; });
  ['holes', 'pars', 'birdies', 'aces', 'bestSwings', 'swipeBeaten', 'cupWins', 'cupPodiums'].forEach(k => { progress[k] = f[k] || 0; }); try { const cb = Object.values(nogCupOf_(st || getSettings_(), name).best); progress.cupBest = cb.length ? Math.min.apply(null, cb) : 0; } catch (e) { progress.cupBest = 0; }   // 🏆 nog-cup1   // 🦝 nog-r5b swipeBeaten = Swipe's flags on the shelf   // ⛳ nog-r3b 🏆 the Club House shelf reads these + the badges
  let badges = []; try { badges = featBadges_({ nogshot: f }).filter(x => x.game === 'nogshot' && x.tier).map(x => ({ stat: x.stat, icon: x.icon, name: x.name, tier: x.tier, medal: x.medal })); } catch (e) { badges = []; }
  const d = jsonSetting_(st || getSettings_(), 'NogBag_' + name, {}) || {}, b = d.bag || {}, bag = {}, seen = {};
  NOG_KINDS_.forEach(k => { const id = String(b[k] || ''), c = NOG_CLUBS_.find(x => x.id === id), set = NOG_SETS_.some(x => x.id === id); bag[k] = owned[id] && ((c && c.kind === k) || set) ? id : ''; });
  NOG_GEAR_KINDS_.forEach(k => { const id = String(b[k] || ''), c = NOG_GEAR_.find(x => x.id === id); bag[k] = owned[id] && c && c.kind === k ? id : ''; });
  Object.keys(d.seen || {}).forEach(id => { if (owned[id]) seen[id] = nogSeenOf_(d.seen[id]); });
  return { owned: owned, progress: progress, bag: bag, seen: seen, badges: badges, worn: nogWornOf_(d.worn) };
}
function nogClubsOwned_(players) { const st = getSettings_(), out = {}; players.forEach(p => { try { out[p.Name] = nogClubsFor_(p.Name, st); } catch (e) { out[p.Name] = { owned: {}, progress: {}, bag: {}, seen: {}, badges: [] }; } }); return out; }
// 🎒 the page saves the bag from the 🏠 Club House (only clubs the player owns stay in it)
function saveNogBag(name, bag, seen) {
  name = String(name || '').trim(); if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) return { ok: false, err: 'no player' };
  const cur = nogClubsFor_(name), b = {}, sn = {};
  NOG_KINDS_.forEach(k => { const id = String((bag || {})[k] || ''), c = NOG_CLUBS_.find(x => x.id === id), set = NOG_SETS_.some(x => x.id === id); b[k] = cur.owned[id] && ((c && c.kind === k) || set) ? id : ''; });
  NOG_GEAR_KINDS_.forEach(k => { const id = String((bag || {})[k] || ''), c = NOG_GEAR_.find(x => x.id === id); b[k] = cur.owned[id] && c && c.kind === k ? id : ''; });   // 🎒 nog-cb3 disc + ball bags
  Object.keys(cur.seen).concat(Object.keys(seen || {})).forEach(id => { if (cur.owned[id]) sn[id] = nogSeenOf_((seen || {})[id] != null ? seen[id] : cur.seen[id]); });
  saveSetting_('NogBag_' + name, JSON.stringify({ bag: b, seen: sn, worn: cur.worn }));
  return { ok: true, bag: b, seen: sn };
}
// 🎁 GeoScout daily treasure counters (today): puzzles solved + Journey chapters / Tower battle wins
function gsDaily_(name, stats) {
  try { const d = dailyRoom_(getSettings_(), name, today_()), x = k => Math.max(0, Number(stats[k]) || 0);
    d.gsSolved = (d.gsSolved || 0) + ['balances', 'compares', 'counts', 'tens', 'wobble', 'fractions', 'shapes', 'patterns'].reduce((a, k) => a + x(k), 0);
    d.gsStory = (d.gsStory || 0) + (x('journeys') ? 1 : 0) + x('battleWins'); saveSetting_('Daily_' + name, JSON.stringify(d)); } catch (e) { console.error('geoscout daily: ' + e.message); }
}
// 🔢 GeoScout 📖 Journey (gs-3): chapters are played in order; finishing one saves feat journeys (max) and gives Adventure miles the FIRST time only
function geoJourneyData_(players) { const f = featRows_(), out = {}; players.forEach(p => { out[p.Name] = f.filter(r => r.name === p.Name && r.game === 'geoscout' && r.stat === 'journeys').reduce((m, r) => Math.max(m, Number(r.value) || 0), 0); }); return out; }
function geoJourneyDone(name, chapter) {
  name = String(name || '').trim(); chapter = Math.floor(Number(chapter));
  if (!name || !(chapter >= 1 && chapter <= 6)) return { ok: false, err: 'bad chapter' };
  const before = featRows_().filter(r => r.name === name && r.game === 'geoscout' && r.stat === 'journeys').reduce((m, r) => Math.max(m, Number(r.value) || 0), 0);
  const first = chapter > before, miles = first ? 5 + chapter : 0;
  const feats = saveFeats(name, 'geoscout', { journeys: chapter, games: 1 });
  if (first) addMiles_(name, miles, 'GeoScout Journey chapter ' + chapter);
  return { ok: true, first: first, miles: miles, feats: feats };
}
function addMiles_(name, miles, reason) {
  const m = Math.floor(Number(miles)); if (!name || !m) return 0;
  let sh = ss_().getSheetByName(MILES_TAB);
  if (!sh) {
    sh = ss_().insertSheet(MILES_TAB);
    sh.getRange(1, 1, 1, MILES_HEADERS.length).setValues([MILES_HEADERS.map(h => h[0] + '\n' + h[1])]);
    try { sh.setFrozenRows(1); sh.getRange(1, 1, 1, MILES_HEADERS.length).setFontWeight('bold').setBackground('#FFF1C9').setWrap(true); MILES_HEADERS.forEach((h, i) => sh.getRange(1, i + 1).setNote(h[2])); sh.setColumnWidths(1, MILES_HEADERS.length, 150); } catch (e) {}
  }
  sh.appendRow([Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'), name, m, String(reason || '')]);
  MILES_MEMO_ = null;
  return m;
}
function itemLine_(id) { return ITEM_LINES.find(l => l.id === id); }
function itemMeta_() {
  return ITEM_LINES.map(l => ({ id: l.id, name: l.name, icon: l.icon, slot: l.slot, game: l.game, soon: l.soon || '', steps: l.steps, parts: l.parts || null, ways: l.ways.map(w => w.how), rides: l.rides ? RIDE_ONS.map(r => ({ id: r.id, name: r.name, icon: r.icon, miles: r.miles, special: r.special ? r.special.how : '', beast: !!r.beast, quest: r.quest ? r.quest.how : '', about: r.about || '' })) : null }));
}
// Everything the unlock rules look at, for one player (Progress, Scores and Feats are each read once per request).
function itemContext_(name, players) {
  const cleared = {}, best = {}, prog = progressRows_();
  let badges = 0;
  prog.forEach(r => { if (r.Name !== name) return; badges += String(r.Tokens || '').split(',').map(t => t.trim()).filter(Boolean).length; });
  ['maze'].concat(Object.keys(LEVEL_GAMES)).forEach(g => { cleared[g] = g === 'maze' ? mazeProgressFor_(name).unlocked : levelProgressFor_(name, g).unlocked; });
  const mini = {}, mp = miniProgressAll_([name])[name];
  Object.keys(mp).forEach(g => { mini[g] = mp[g].unlocked; });
  const days = {};
  scoreRows_().forEach(r => {
    if (r.name !== name) return;
    days[String(r.date).slice(0, 10)] = true;
    const b = best[r.game] = best[r.game] || { score: 0, time: 0 };
    if (r.score > b.score) b.score = r.score;
    if (r.timeSec > 0 && (!b.time || r.timeSec < b.time)) b.time = r.timeSec;
  });
  const f = featsFor_(name);
  let levels = 0, hards = 0, extremes = 0, hardcores = 0;
  Object.keys(cleared).forEach(g => { levels += Math.min(LEVEL_COUNT, cleared[g]); if (cleared[g] >= 4) hards++; if (cleared[g] >= 5) extremes++; if (cleared[g] >= 6) hardcores++; });
  const titles = Math.max(0, titlesFor_(name, players, f).length - 1);   // "Newcomer" doesn't count
  return { cleared: cleared, mini: mini, best: best, f: f, levels: levels, hards: hards, extremes: extremes, hardcores: hardcores, badges: badges, titles: titles, days: Object.keys(days).length };
}
function itemsFor_(name, players) {
  const x = itemContext_(name, players), out = {}, ways = {}, grants = grantsFor_(name);
  const mi = milesFor_(name, x); x.miles = mi.total; x.dailies = Math.floor((mi.from.daily || 0) / 3);   // ride-on ways look at x.miles (+ beast quests at x.dailies)
  ITEM_LINES.forEach(l => {
    const done = l.ways.map(w => { try { return !!w.r(x); } catch (e) { return false; } });
    out[l.id] = Math.min(l.steps.length, done.filter(Boolean).length + (l.rides || l.computed ? 0 : grants[l.id] || 0));
    ways[l.id] = done;
    if (l.rides) out.rides = done.map((d, i) => d ? i : -1).filter(i => i >= 0);   // which ride-ons (not just how many)
  });
  out.miles = mi.total; out.milesFrom = mi.from;
  out.beastQuests = RIDE_ONS.map((r, i) => { if (!r.beast) return -1; try { return r.quest.r(x) ? i : -1; } catch (e) { return -1; } }).filter(i => i >= 0);   // 🌟 beast quests done (miles shown apart)
  return { owned: out, ways: ways };
}
// My unlocks only (the Family Room refreshes these after activity).
function getMyItems(name) {
  const players = activePlayers_(listProfilesFull());
  if (!name || !players.some(p => p.Name === name)) return null;
  const it = itemsFor_(name, players);
  return { lines: itemMeta_(), owned: it.owned, ways: it.ways, seen: seenFor_(getSettings_(), name) };
}
function seenFor_(st, name) { try { return JSON.parse(st['Seen_' + name] || '{}') || {}; } catch (e) { return {}; } }
// The Collection page: every line, what each player owns, and what I have already seen.
function getItemsData(player) {
  const players = activePlayers_(listProfilesFull()), st = getSettings_(), owned = {};
  let ways = {};
  players.forEach(p => { const it = itemsFor_(p.Name, players); owned[p.Name] = it.owned; if (p.Name === player) ways = it.ways; });
  const made = {}; players.forEach(p => { made[p.Name] = creationsFor_(p.Name).map(c => ({ id: c.id, type: c.type, name: c.name, look: c.look, maker: c.maker, stars: c.stars, show: c.show })); });
  return { arts: (typeof artShelf_ === 'function' ? artShelf_(players) : {}), made: made, lines: itemMeta_(), owned: owned, ways: ways, seen: player ? seenFor_(st, player) : {}, players: players.map(p => ({ Name: p.Name, avatar: parseAvatar_(st['Avatar_' + p.Name]) })), player: player || '', settings: publicSettings_(st) };
}
function markItemsSeen(name, counts) {
  if (!name) return {};
  const clean = {};
  Object.keys(counts || {}).forEach(id => { const l = itemLine_(id), n = Math.floor(Number(counts[id])); if (l && n > 0) clean[id] = Math.min(n, l.steps.length); });
  saveSetting_('Seen_' + name, JSON.stringify(clean));
  return clean;
}
// Small activity counters from the room / app (jumps, crawling, moves, archive visits, look changes).
function saveRoomStats(name, stats) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  const clean = {};
  ['jumps', 'crawl', 'gestures'].forEach(k => { const n = Math.floor(Number((stats || {})[k])); if (n > 0) clean[k] = Math.min(n, 500); });
  if (!Object.keys(clean).length) return { newBadges: [], newTitles: [] };
  const date = today_(), d = dailyRoom_(getSettings_(), name, date);
  Object.keys(clean).forEach(k => { d[k] = (d[k] || 0) + clean[k]; });
  saveSetting_('Daily_' + name, JSON.stringify(d));
  return saveFeats(name, 'room', clean);
}


/* ---------- Wardrobe tab: extra evolution steps given by the daily treasures ---------- */
const WARDROBE_TAB = 'Wardrobe';
const WARDROBE_COL = { id: 0, name: 1, line: 2, steps: 3, source: 4, date: 5 };
const WARDROBE_HEADERS = [
  ['Grant ID', 'grantId', 'Player|Source — made by the app. Do not edit.'],
  ['Player', 'name', 'Name exactly as on the Profiles tab'],
  ['Item line', 'lineId', 'An ITEM_LINES id in Code.gs (explorer, sword, wings…)'],
  ['Steps', 'steps', 'How many evolution steps this gave (usually 1)'],
  ['Source', 'source', 'daily:yyyy-MM-dd:slot — which daily treasure'],
  ['Date', 'date', 'yyyy-MM-dd HH:mm'],
];
const WARDROBE_WIDTH = WARDROBE_HEADERS.length;
function wardrobeSheet_() {
  let sh = ss_().getSheetByName(WARDROBE_TAB);
  if (!sh) {
    sh = ss_().insertSheet(WARDROBE_TAB);
    sh.getRange(1, 1, 1, WARDROBE_WIDTH).setValues([WARDROBE_HEADERS.map(h => h[0] + '\n' + h[1])]);
    styleWardrobeSheet();
  }
  return sh;
}
// Look of the Wardrobe tab (sheet standard). Safe to re-run from the editor.
function styleWardrobeSheet() {
  const sh = ss_().getSheetByName(WARDROBE_TAB);
  if (!sh) return;
  try {
    const head = sh.getRange(1, 1, 1, WARDROBE_WIDTH);
    head.setValues([WARDROBE_HEADERS.map(h => '🔒 ' + h[0] + '\n' + h[1])])
      .setBackground('#00897B').setFontColor('#FFFFFF').setFontWeight('bold')
      .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([WARDROBE_HEADERS.map(h => h[2])]);
    sh.setRowHeight(1, 46); sh.setFrozenRows(1); sh.setFrozenColumns(2);
    sh.getRange(2, 1, sh.getMaxRows() - 1, WARDROBE_WIDTH).setNumberFormat('@').setFontSize(10).setVerticalAlignment('middle');
    [230, 130, 120, 70, 170, 140].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getRange(2, 1, sh.getMaxRows() - 1, 1).setFontFamily('Roboto Mono').setFontColor('#757575');
    sh.getBandings().forEach(b => b.remove());
    sh.getRange(1, 1, sh.getMaxRows(), WARDROBE_WIDTH).applyRowBanding().setHeaderRowColor('#00897B').setFirstRowColor('#FFFFFF').setSecondRowColor('#E7F5F3');
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET)
      .filter(p => String(p.getDescription()).indexOf('🔒 STEAM Playground') === 0).forEach(p => p.remove());
    sh.protect().setDescription('🔒 STEAM Playground — Wardrobe (app managed)').setWarningOnly(true);
  } catch (e) {
    Logger.log('styleWardrobeSheet: ' + e.message);
  }
}
let WARDROBE_MEMO_ = null;
function wardrobeRows_() {
  if (WARDROBE_MEMO_ && WARDROBE_MEMO_.ss === ss_()) return WARDROBE_MEMO_.rows;
  const sh = ss_().getSheetByName(WARDROBE_TAB);
  let rows = [];
  if (sh && sh.getLastRow() > 1) {
    const C = WARDROBE_COL;
    rows = sh.getRange(2, 1, sh.getLastRow() - 1, WARDROBE_WIDTH).getValues()
      .map(r => ({ id: String(r[C.id]).trim(), name: String(r[C.name]), line: String(r[C.line]), steps: Number(r[C.steps]) || 0, source: String(r[C.source]) }))
      .filter(r => r.id);
  }
  WARDROBE_MEMO_ = { ss: ss_(), rows: rows };
  return rows;
}
function grantsFor_(name) { const out = {}; wardrobeRows_().forEach(r => { if (r.name === name && r.steps > 0) out[r.line] = (out[r.line] || 0) + r.steps; }); return out; }

/* ---------- Ghosts tab: each player's best ride per Turbo Trail level, replayed as a see-through car ---------- */
// One row per player + game + level (the best clear only). Data = the recorded ride (JSON), read
// only when someone races that ghost, so page boots stay small.
const GHOSTS_TAB = 'Ghosts';
const GHOSTS_COL = { id: 0, name: 1, game: 2, level: 3, track: 4, time: 5, score: 6, look: 7, date: 8, world: 9, data: 10 };
// Each world has its own Ghost track per level (6 worlds × 5 levels); the ride type tells an old row's world.
const GHOST_WORLDS = { car: 'roadtrip', rocket: 'space', bike: 'jungle', dragon: 'dragon', horse: 'horse', boat: 'ship' };
const GHOSTS_HEADERS = [
  ['Ghost ID', 'ghostId', 'Player|game|level|world — made by the app. Do not edit.'],
  ['Player', 'name', 'Name exactly as on the Profiles tab'],
  ['Game', 'gameId', 'turbo'],
  ['Level', 'level', '0 Basic · 1 Junior · 2 Intermediate · 3 Hard · 4 Extreme'],
  ['Track', 'track', 'The Ghost track number (same for everyone on a level)'],
  ['Time (s)', 'timeSec', 'Race time of this best ride, in seconds'],
  ['Score', 'score', 'Points in that race'],
  ['Ride', 'look', 'Ride + colour + sticker + trail (JSON)'],
  ['Saved', 'date', 'yyyy-MM-dd HH:mm'],
  ['World', 'world', 'roadtrip · space · jungle · dragon · horse · ship (each has its own Ghost track)'],
  ['Ride data', 'data', 'Where the ride was every 0.15 s (JSON) — app managed, very long'],
];
const GHOSTS_WIDTH = GHOSTS_HEADERS.length;
const GHOST_GAMES = ['turbo'];
function ghostsSheet_() {
  let sh = ss_().getSheetByName(GHOSTS_TAB);
  if (!sh) {
    sh = ss_().insertSheet(GHOSTS_TAB);
    sh.getRange(1, 1, 1, GHOSTS_WIDTH).setValues([GHOSTS_HEADERS.map(h => h[0] + '\n' + h[1])]);
    styleGhostsSheet();
  }
  return sh;
}
// Look of the Ghosts tab (sheet standard). Safe to re-run from the editor.
function styleGhostsSheet() {
  const sh = ss_().getSheetByName(GHOSTS_TAB);
  if (!sh) return;
  try {
    const head = sh.getRange(1, 1, 1, GHOSTS_WIDTH);
    head.setValues([GHOSTS_HEADERS.map(h => '🔒 ' + h[0] + '\n' + h[1])])
      .setBackground('#5E35B1').setFontColor('#FFFFFF').setFontWeight('bold')
      .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([GHOSTS_HEADERS.map(h => h[2])]);
    sh.setRowHeight(1, 46); sh.setFrozenRows(1); sh.setFrozenColumns(2);
    sh.getRange(2, 1, sh.getMaxRows() - 1, GHOSTS_WIDTH).setNumberFormat('@').setFontSize(10).setVerticalAlignment('middle').setWrap(false);
    [230, 120, 80, 60, 110, 80, 80, 200, 130, 100, 260].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getRange(2, 1, sh.getMaxRows() - 1, 1).setFontFamily('Roboto Mono').setFontColor('#757575');
    sh.getRange(2, GHOSTS_COL.data + 1, sh.getMaxRows() - 1, 1).setFontColor('#9E9E9E');
    sh.getBandings().forEach(b => b.remove());
    sh.getRange(1, 1, sh.getMaxRows(), GHOSTS_WIDTH).applyRowBanding().setHeaderRowColor('#5E35B1').setFirstRowColor('#FFFFFF').setSecondRowColor('#EDE7F6');
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET)
      .filter(p => String(p.getDescription()).indexOf('🔒 STEAM Playground') === 0).forEach(p => p.remove());
    sh.protect().setDescription('🔒 STEAM Playground — Ghosts (app managed)').setWarningOnly(true);
  } catch (e) {
    Logger.log('styleGhostsSheet: ' + e.message);
  }
}
// Rows without the long ride data (for menus); withData reads it too (for a race).
function ghostRows_(withData) {
  const sh = ss_().getSheetByName(GHOSTS_TAB);
  if (!sh || sh.getLastRow() < 2) return [];
  const C = GHOSTS_COL, width = Math.min(sh.getLastColumn(), withData ? GHOSTS_WIDTH : GHOSTS_WIDTH - 1);
  return sh.getRange(2, 1, sh.getLastRow() - 1, Math.max(width, C.date + 1)).getValues().map((r, i) => {
    let look = {}; try { look = JSON.parse(r[C.look] || '{}'); } catch (e) {}
    let world = String(r[C.world] || ''), data = withData ? String(r[C.data] || '') : '';
    if (world.charAt(0) === '{') { if (withData) data = world; world = ''; }   // a row from before the World column
    if (!world) world = GHOST_WORLDS[look.ride] || 'roadtrip';
    const o = { row: i + 2, id: String(r[C.id]).trim(), name: String(r[C.name]), game: String(r[C.game]), level: Number(r[C.level]), track: String(r[C.track]), timeSec: Number(r[C.time]) || 0, score: Number(r[C.score]) || 0, look: look, world: world };
    if (withData) o.data = data;
    return o;
  }).filter(o => o.id && o.timeSec > 0);
}
function ghostSummaries_(gameId, players) {
  const names = {}; players.forEach(p => { names[p.Name] = true; });
  const out = {};
  ghostRows_(false).forEach(g => { if (g.game !== gameId || !names[g.name] || !(g.level >= 0 && g.level < LEVEL_COUNT)) return;
    const w = out[g.world] = out[g.world] || {}; (w[g.level] = w[g.level] || []).push({ name: g.name, timeSec: g.timeSec, score: g.score, look: g.look }); });
  Object.keys(out).forEach(w => Object.keys(out[w]).forEach(k => out[w][k].sort((a, b) => a.timeSec - b.timeSec)));
  return out;   // {world: {level: [fastest first]}}
}
// The recorded rides of the ghosts a player picked (up to 3).
function getGhostData(gameId, levelIndex, names, world) {
  if (GHOST_GAMES.indexOf(gameId) === -1) throw new Error('Unknown game.');
  const lvl = Number(levelIndex), want = {}; (names || []).slice(0, 3).forEach(n => { want[String(n)] = true; });
  world = String(world || 'roadtrip');
  return ghostRows_(true).filter(g => g.game === gameId && g.level === lvl && g.world === world && want[g.name])
    .map(g => ({ name: g.name, timeSec: g.timeSec, score: g.score, look: g.look, data: g.data }));
}
// Keeps a ride only when it is the player's fastest clear on that level.
function saveGhost(gameId, name, levelIndex, ghost) {
  if (GHOST_GAMES.indexOf(gameId) === -1) throw new Error('Unknown game.');
  const lvl = Number(levelIndex), g = ghost || {}, timeSec = Math.round(Number(g.timeSec) * 10) / 10, data = String(g.data || '');
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Unknown player.');
  if (!(lvl >= 0 && lvl < LEVEL_COUNT) || !(timeSec > 0) || data.length < 10 || data.length > 48000) throw new Error('Bad ghost.');
  try { const d = JSON.parse(data); if (!d || !Array.isArray(d.p)) throw new Error('x'); } catch (e) { throw new Error('Bad ghost.'); }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const world = String(g.world || ''), worlds = Object.keys(GHOST_WORLDS).map(k => GHOST_WORLDS[k]);
    if (worlds.indexOf(world) === -1) throw new Error('Bad ghost.');
    const sh = ghostsSheet_(), id = name + '|' + gameId + '|' + lvl + '|' + world, old = ghostRows_(false).filter(r => r.name === name && r.game === gameId && r.level === lvl && r.world === world)[0];
    if (old && old.timeSec <= timeSec) return { saved: false, best: old.timeSec };
    const look = g.look && typeof g.look === 'object' ? { ride: String(g.look.ride || '').slice(0, 20), col: Number(g.look.col) || 0, decal: Number(g.look.decal) || 0, trail: Number(g.look.trail) || 0 } : {};
    const row = [id, name, gameId, String(lvl), String(g.track || '').slice(0, 20), String(timeSec), String(Math.round(Number(g.score) || 0)), JSON.stringify(look),
      Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'), world, data];
    if (old) sh.getRange(old.row, 1, 1, GHOSTS_WIDTH).setValues([row]);
    else sh.getRange(sh.getLastRow() + 1, 1, 1, GHOSTS_WIDTH).setNumberFormat('@').setValues([row]);
    return { saved: true, first: !old, best: timeSec };
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Furniture Workshop + Design Show: things players build, use in My Room, give, and vote on ---------- */
// One row per creation. Look = the parts chosen (JSON, small); Owners = who has it (maker + gifts);
// Votes = {voter: 1-3 stars}; Stars = their total (kept in step). A deleted creation keeps its row (Deleted = yes).
const CREATIONS_TAB = 'Creations';
const CREATIONS_COL = { id: 0, maker: 1, type: 2, name: 3, look: 4, owners: 5, show: 6, votes: 7, stars: 8, made: 9, deleted: 10 };
const CREATIONS_HEADERS = [
  ['Creation ID', 'creationId', 'Made by the app. Do not edit.'],
  ['Maker', 'maker', 'Who built it (Profiles name)'],
  ['Type', 'type', 'chair · table · bed · desk · sofa · shelf · lamp · wardrobe'],
  ['Name', 'name', 'The name the maker gave it'],
  ['Look', 'look', 'Colours, pattern, parts, sticker (JSON)'],
  ['Owners', 'owners', 'Who has it, as a JSON list — the maker and anyone given a copy'],
  ['In the show', 'inShow', 'yes = shown in the Design Show for votes'],
  ['Votes', 'votes', 'JSON {voter: stars 1-3}'],
  ['Stars', 'stars', 'Total stars (kept up to date by the app)'],
  ['Made', 'made', 'yyyy-MM-dd HH:mm'],
  ['Deleted', 'deleted', 'yes = the maker removed it'],
];
const CREATIONS_WIDTH = CREATIONS_HEADERS.length;
// type: [floor size, choices per part, part with a "My drawing" choice (-1 = none)] — keep in step with AvatarKit CREATION_TYPES.
const CREATION_TYPES_ = { chair: [[1, 1], [4, 3, 5], 2], table: [[2, 2], [4, 3, 5], 2], bed: [[2, 2], [3, 5, 3], 1], desk: [[2, 1], [4, 2, 5], 2], sofa: [[2, 1], [3, 3, 3], 1], shelf: [[1, 1], [4, 3, 4], 0], lamp: [[1, 1], [3, 3, 4], 2], wardrobe: [[2, 1], [3, 3, 3], 1],
  nightstand: [[1, 1], [3, 3, 4], 1], coffeetable: [[2, 1], [3, 3, 4], 2], media: [[2, 1], [3, 3, 4], 1], clock: [[1, 1], [3, 3, 3], 1], mirror: [[1, 1], [3, 4, 3], 1], painting: [[1, 1], [4, 3, 3], -1], curtain: [[1, 1], [3, 3, 3], 1], valet: [[1, 1], [3, 4, 3], 1] };
// Where it goes in My Room (same rules as AvatarKit crPlace): wall spots 0-5, the window (6) for curtains, or the floor.
function placeOf_(type, look) {
  const p = (look && look.parts) || [];
  if (type === 'painting' || (type === 'clock' && p[0] === 0) || (type === 'mirror' && p[0] === 0)) return { wall: true };
  if (type === 'curtain') return { wall: true, window: true };
  if (type === 'mirror' && p[0] === 2) return { fp: [2, 1] };
  return { fp: CREATION_TYPES_[type][0] };
}
const WALL_SPOTS = 7;
const CREATIONS_PER_PLAYER = 24;
function creationsSheet_() {
  let sh = ss_().getSheetByName(CREATIONS_TAB);
  if (!sh) {
    sh = ss_().insertSheet(CREATIONS_TAB);
    sh.getRange(1, 1, 1, CREATIONS_WIDTH).setValues([CREATIONS_HEADERS.map(h => h[0] + '\n' + h[1])]);
    styleCreationsSheet();
  }
  return sh;
}
// Look of the Creations tab (sheet standard). Safe to re-run from the editor.
function styleCreationsSheet() {
  const sh = ss_().getSheetByName(CREATIONS_TAB);
  if (!sh) return;
  try {
    const head = sh.getRange(1, 1, 1, CREATIONS_WIDTH);
    head.setValues([CREATIONS_HEADERS.map(h => '🔒 ' + h[0] + '\n' + h[1])])
      .setBackground('#C2410C').setFontColor('#FFFFFF').setFontWeight('bold')
      .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([CREATIONS_HEADERS.map(h => h[2])]);
    sh.setRowHeight(1, 46); sh.setFrozenRows(1); sh.setFrozenColumns(2);
    sh.getRange(2, 1, sh.getMaxRows() - 1, CREATIONS_WIDTH).setNumberFormat('@').setFontSize(10).setVerticalAlignment('middle').setWrap(false);
    [150, 110, 80, 140, 220, 160, 70, 180, 60, 130, 70].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getRange(2, 1, sh.getMaxRows() - 1, 1).setFontFamily('Roboto Mono').setFontColor('#757575');
    sh.getBandings().forEach(b => b.remove());
    sh.getRange(1, 1, sh.getMaxRows(), CREATIONS_WIDTH).applyRowBanding().setHeaderRowColor('#C2410C').setFirstRowColor('#FFFFFF').setSecondRowColor('#FFF1E6');
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET)
      .filter(p => String(p.getDescription()).indexOf('🔒 STEAM Playground') === 0).forEach(p => p.remove());
    sh.protect().setDescription('🔒 STEAM Playground — Creations (app managed)').setWarningOnly(true);
  } catch (e) {
    Logger.log('styleCreationsSheet: ' + e.message);
  }
}
let CREATIONS_MEMO_ = null;
function creationRows_() {
  if (CREATIONS_MEMO_ && CREATIONS_MEMO_.ss === ss_()) return CREATIONS_MEMO_.rows;
  const sh = ss_().getSheetByName(CREATIONS_TAB), C = CREATIONS_COL;
  let rows = [];
  if (sh && sh.getLastRow() > 1) {
    rows = sh.getRange(2, 1, sh.getLastRow() - 1, CREATIONS_WIDTH).getValues().map((r, i) => {
      const j = (v, f) => { try { const x = JSON.parse(v || ''); return x == null ? f : x; } catch (e) { return f; } };
      return { row: i + 2, id: String(r[C.id]).trim(), maker: String(r[C.maker]), type: String(r[C.type]), name: String(r[C.name]), look: j(r[C.look], {}), owners: j(r[C.owners], []),
        show: String(r[C.show]).toLowerCase() === 'yes', votes: j(r[C.votes], {}), stars: Number(r[C.stars]) || 0, made: String(r[C.made]), deleted: String(r[C.deleted]).toLowerCase() === 'yes' };
    }).filter(c => c.id && !c.deleted && CREATION_TYPES_[c.type]);
  }
  CREATIONS_MEMO_ = { ss: ss_(), rows: rows };
  return rows;
}
function writeCreation_(c) {
  const sh = creationsSheet_(), row = [c.id, c.maker, c.type, c.name, JSON.stringify(c.look), JSON.stringify(c.owners), c.show ? 'yes' : '', JSON.stringify(c.votes || {}), String(c.stars || 0), c.made, c.deleted ? 'yes' : ''];
  if (c.row) sh.getRange(c.row, 1, 1, CREATIONS_WIDTH).setValues([row]);
  else { const r = sh.getLastRow() + 1; sh.getRange(r, 1, 1, CREATIONS_WIDTH).setNumberFormat('@').setValues([row]); c.row = r; }
  CREATIONS_MEMO_ = null;
}
function cleanLook_(type, look) {
  look = look || {}; const T = CREATION_TYPES_[type], n = (v, m) => Math.max(0, Math.min(m - 1, Math.floor(Number(v)) || 0));
  const mask = /^[0-9a-f]{144}$/.test(String(look.mask || '')) && T[2] >= 0 ? String(look.mask) : '';       // Part Printer drawing (24 × 24)
  const pix = type === 'painting' && /^[0-9a-f]{2304}$/.test(String(look.pix || '')) ? String(look.pix) : '';  // painting (48 × 48, 16 colours)
  const out = { col: n(look.col, 12), acc: n(look.acc, 12), pat: n(look.pat, 6), parts: T[1].map((m, i) => n((look.parts || [])[i], m + (i === T[2] && mask ? 1 : 0))), stk: n(look.stk, 12) };
  if (mask) out.mask = mask; if (pix) { out.pix = pix; if (look.upl) out.upl = 1; }
  return out;
}
function publicCreation_(c, viewer) {
  return { id: c.id, maker: c.maker, type: c.type, name: c.name, look: c.look, owners: c.owners, show: c.show, stars: c.stars, votes: Object.keys(c.votes || {}).length, myVote: viewer ? (c.votes || {})[viewer] || 0 : 0, made: c.made };
}
function creationsFor_(name) { return creationRows_().filter(c => c.owners.indexOf(name) !== -1); }
function checkPlayer_(name) { if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.'); }
// Boot for the Workshop page.
function getWorkshopData(player) {
  const players = activePlayers_(listProfilesFull()), st = getSettings_();
  return { players: players.map(p => ({ Name: p.Name, Age: p.Age || '' })), avatars: players.reduce((m, p) => { m[p.Name] = parseAvatar_(st['Avatar_' + p.Name]); return m; }, {}),
    settings: publicSettings_(st), player: player || '', creations: creationRows_().filter(c => players.some(p => p.Name === c.maker)).map(c => publicCreation_(c, player)),
    giftsLeft: player ? giftsLeft_(st, player) : 0 };
}
// Build something new, or change one you made.
function saveCreation(name, creation) {
  checkPlayer_(name);
  const c = creation || {}, type = String(c.type || '');
  if (!CREATION_TYPES_[type]) throw new Error('Pick something to build.');
  const title = String(c.name || '').replace(/[<>]/g, '').trim().slice(0, 24) || 'My ' + type;
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    let row = c.id ? creationRows_().find(x => x.id === String(c.id)) : null;
    if (row && row.maker !== name) throw new Error('Only ' + row.maker + ' can change this one.');
    if (!row) {
      if (creationRows_().filter(x => x.maker === name).length >= CREATIONS_PER_PLAYER) throw new Error('Your workshop is full (' + CREATIONS_PER_PLAYER + ' things) — remove one first.');
      row = { id: 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), maker: name, owners: [name], votes: {}, stars: 0, show: false, made: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') };
      safeRecordFeats_(name, 'workshop', { made: 1 });
      const dd = dailyRoom_(getSettings_(), name, today_()); dd.built = (dd.built || 0) + 1; saveSetting_('Daily_' + name, JSON.stringify(dd));
    }
    row.type = type; row.name = title; row.look = cleanLook_(type, c.look);
    if (typeof c.show === 'boolean') row.show = c.show;
    writeCreation_(row);
    return publicCreation_(row, name);
  } finally { lock.releaseLock(); }
}
function deleteCreation(name, id) {
  checkPlayer_(name);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const row = creationRows_().find(x => x.id === String(id));
    if (!row) return { ok: true };
    if (row.maker !== name) throw new Error('Only ' + row.maker + ' can remove this one.');
    row.deleted = true; writeCreation_(row);
    return { ok: true };
  } finally { lock.releaseLock(); }
}
// Design Show: put it in / take it out (maker), and votes (1-3 stars, not your own, 0 takes the vote back).
function setInShow(name, id, on) {
  checkPlayer_(name);
  const row = creationRows_().find(x => x.id === String(id));
  if (!row || row.maker !== name) throw new Error('Only the maker can enter it in the show.');
  row.show = !!on; writeCreation_(row);
  return publicCreation_(row, name);
}
function voteCreation(voter, id, stars) {
  checkPlayer_(voter);
  const n = Math.max(0, Math.min(3, Math.floor(Number(stars)) || 0));
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const row = creationRows_().find(x => x.id === String(id));
    if (!row || !row.show) throw new Error('That one is not in the show.');
    if (row.maker === voter) throw new Error('You can\'t vote for your own — ask the family! 😊');
    const first = !row.votes[voter];
    if (n) row.votes[voter] = n; else delete row.votes[voter];
    row.stars = Object.keys(row.votes).reduce((s, k) => s + (Number(row.votes[k]) || 0), 0);
    writeCreation_(row);
    if (first && n) safeRecordFeats_(voter, 'workshop', { votes: 1 });
    safeRecordFeats_(row.maker, 'workshop', { topStars: row.stars });
    return publicCreation_(row, voter);
  } finally { lock.releaseLock(); }
}
// Give a copy to someone in the family: it arrives as a gift in their My Room (counts toward today's gifts).
function giveCreation(from, to, id) {
  checkPlayer_(from); checkPlayer_(to);
  if (from === to) throw new Error('Give it to someone else 🙂');
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const st = getSettings_(), row = creationRows_().find(x => x.id === String(id));
    if (!row || row.owners.indexOf(from) === -1) throw new Error('You don\'t have that one.');
    if (row.owners.indexOf(to) !== -1) throw new Error(to + ' already has it!');
    if (giftsLeft_(st, from) <= 0) throw new Error('That\'s ' + GIFTS_PER_DAY + ' gifts today — more tomorrow! 💝');
    row.owners.push(to); writeCreation_(row);
    const list = jsonSetting_(st, 'Gifts_' + to, []);
    list.push({ id: String(Date.now()) + Math.floor(Math.random() * 1000), from: from, kind: 'creation', label: row.name, at: Date.now(), opened: false });
    while (list.length > 30) { const i = list.findIndex(g => g.opened); list.splice(i >= 0 ? i : 0, 1); }
    const d = dailyRoom_(st, from, today_()); d.giftsSent = (d.giftsSent || 0) + 1;
    saveSettings({ ['Gifts_' + to]: JSON.stringify(list), ['Daily_' + from]: JSON.stringify(d) });
    safeRecordFeats_(from, 'room', { gifts: 1 }); safeRecordFeats_(to, 'room', { received: 1 }); safeRecordFeats_(from, 'workshop', { given: 1 });
    return { ok: true, left: GIFTS_PER_DAY - d.giftsSent, creation: publicCreation_(row, from) };
  } finally { lock.releaseLock(); }
}

/* ---------- Daily treasures: 3 items a day (same for the whole family), each with a goal for today ---------- */
const MINI_IDS_ = ['color-match', 'count-match', 'code-robot', 'trash-pointer'];
// 📏 s1: DAILY_GOALS → GameData.gs (moved word for word).
function today_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'); }
// Picks the same 3 lines + 3 goals for everyone on a given date (any new line added to ITEM_LINES joins the rotation).
function dailyPicks_(date) {
  let seed = hash_(date);
  const next = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const lines = ITEM_LINES.filter(l => !l.rides && !l.computed).map(l => l.id), goals = DAILY_GOALS.map(g => g.id), out = [];
  for (let i = 0; i < 3; i++) {
    const li = lines.splice(Math.floor(next() * lines.length), 1)[0], gi = goals.splice(Math.floor(next() * goals.length), 1)[0];
    out.push({ slot: i, line: li, goal: gi });
  }
  return out;
}
function hash_(s) { let h = 2166136261; String(s).split('').forEach(ch => { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }); return h >>> 0; }
function dailyRoom_(st, name, date) { try { const d = JSON.parse(st['Daily_' + name] || '{}'); return d.date === date ? d : { date: date }; } catch (e) { return { date: date }; } }
function dailyFor_(name, players, date) {
  date = date || today_();
  const st = getSettings_(), rows = scoreRows_().filter(r => r.name === name && String(r.date).slice(0, 10) === date);
  const d = { rows: rows, room: dailyRoom_(st, name, date) };
  const owned = name ? itemsFor_(name, players).owned : {};
  const claimed = {};
  wardrobeRows_().forEach(r => { if (r.name === name && r.source.indexOf('daily:' + date + ':') === 0) claimed[r.source.split(':')[2]] = true; });
  return dailyPicks_(date).map(p => {
    const l = itemLine_(p.line), g = DAILY_GOALS.find(x => x.id === p.goal), have = owned[p.line] || 0;
    let done = false; try { done = !!g.r(d); } catch (e) {}
    return { slot: p.slot, line: p.line, name: l.name, icon: l.icon, slotType: l.slot, steps: l.steps.length, have: have, nextStep: have < l.steps.length ? l.steps[have] : '',
      goal: g.how, goalIcon: g.icon, done: done, claimed: !!claimed[p.slot], full: have >= l.steps.length };
  });
}
// The Dashboard card: today's 3 treasures for the chosen player.
function getDailyData(player) {
  const players = activePlayers_(listProfilesFull());
  const p = players.find(x => x.Name === player);
  return { date: today_(), picks: dailyFor_(p ? p.Name : '', players), player: p ? p.Name : '', avatar: p ? parseAvatar_(getSettings_()['Avatar_' + p.Name]) : null };
}
// 🕹️ sk-1 a 🎁 joystick-skin pickup in a game (e.g. a Brawl floor capsule): +1 step on the first joystick line that isn't full, at most 1 per game per day (3 a day in all).
function grantJoySkin(name, game) {
  const players = activePlayers_(listProfilesFull());
  if (!name || !players.some(p => p.Name === name)) throw new Error('Pick a player first.');
  game = String(game || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30) || 'game';
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    WARDROBE_MEMO_ = null;
    const date = today_(), mine = wardrobeRows_().filter(r => r.name === name && r.source.indexOf('pickup:') === 0 && r.source.slice(-10) === date);
    const own0 = itemsFor_(name, players).owned, l = ['joyskin', 'joyskin2', 'joyskin3'].map(itemLine_).find(x => (own0[x.id] || 0) < x.steps.length);
    if (!l) return { got: false, full: true, have: 24, why: 'You have every joystick skin ⭐' };
    const have0 = own0[l.id] || 0;
    if (mine.some(r => r.source === 'pickup:' + game + ':' + date) || mine.length >= 3) return { got: false, have: have0, why: 'One joystick capsule per game per day — come back tomorrow!' };
    const sh = wardrobeSheet_(), stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'), source = 'pickup:' + game + ':' + date;
    sh.getRange(Math.max(1, sh.getLastRow()) + 1, 1, 1, WARDROBE_WIDTH).setNumberFormat('@').setValues([[name + '|' + source, name, l.id, '1', source, stamp]]);
    WARDROBE_MEMO_ = null;
    const have = itemsFor_(name, players).owned[l.id] || 0, off = { joyskin: 0, joyskin2: 8, joyskin3: 16 }[l.id];
    return { got: have > have0, line: l.id, have: have, v: off + have - 1, step: l.steps[have - 1], full: have >= l.steps.length };   // v = index in JoySkins.LIST
  } finally { lock.releaseLock(); }
}
// Claim one: the goal must be done today and not claimed yet → +1 evolution step on that line.
function claimDaily(name, slot) {
  const players = activePlayers_(listProfilesFull());
  if (!name || !players.some(p => p.Name === name)) throw new Error('Pick a player first.');
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    WARDROBE_MEMO_ = null;
    const date = today_(), pick = dailyFor_(name, players, date).find(x => x.slot === Number(slot));
    if (!pick) throw new Error('No such treasure today.');
    if (pick.claimed) throw new Error('Already claimed today 🙂');
    if (!pick.done) throw new Error('Not yet — ' + pick.goal + '!');
    if (pick.full) throw new Error('You already have every step of ' + pick.name + ' ⭐');
    const sh = wardrobeSheet_(), stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
    const source = 'daily:' + date + ':' + pick.slot, at = Math.max(1, sh.getLastRow()) + 1;
    sh.getRange(at, 1, 1, WARDROBE_WIDTH).setNumberFormat('@').setValues([[name + '|' + source, name, pick.line, '1', source, stamp]]);
    WARDROBE_MEMO_ = null;
    const it = itemsFor_(name, players);
    return { line: pick.line, name: pick.name, icon: pick.icon, have: it.owned[pick.line], step: itemLine_(pick.line).steps[it.owned[pick.line] - 1], picks: dailyFor_(name, players, date) };
  } finally { lock.releaseLock(); }
}

/* ---------- player PINs (protect each player's avatar, wardrobe and room) ---------- */
function pinHash_(name, pin) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'steam-playground|' + name + '|' + pin, Utilities.Charset.UTF_8);
  return Utilities.base64Encode(bytes);
}
function hasPlayerPin_(name, st) { st = st || getSettings_(); return !!(st['PlayerPIN_' + name] || st['PlayerPIC_' + name]); }   // 🖼️ pin-2: numbers or pictures
/* ===== 💥 ck-1b 📚 Comic Book: one row per comic (a page recipe, names only, ~2 KB) · 👍 votes · 🏅 Comic of the day ===== */
// Pages come from 🎨 Make my comic (Collection, needs the player's PIN) and later from games (Comic.save, no PIN, max 20 a day per player).
const COMICS_TAB = 'Comics';
const COMICS_HEADERS = [
  ['Id', 'id', 'c + time + random (never reused)'],
  ['Player', 'player', 'whose book it goes in'],
  ['Game', 'game', 'game id, or "maker" = 🎨 Make my comic'],
  ['Title', 'title', 'cover title'],
  ['Page', 'page', 'JSON page recipe (layout, panels, words) — player NAMES only, pictures are drawn from today\'s avatars'],
  ['Votes', 'votes', 'JSON ["Name|yyyy-MM-dd", …] — one 👍 per player per day'],
  ['Made', 'made', 'yyyy-MM-dd HH:mm'],
  ['Deleted', 'deleted', '"yes" = removed by the maker (kept for history)']
];
const COMICS_WIDTH = COMICS_HEADERS.length, COMIC_MAX_CHARS_ = 6000, COMIC_DAY_LIMIT_ = 20;
function comicsSheet_(create) {
  let sh = ss_().getSheetByName(COMICS_TAB);
  if (!sh && create) { sh = ss_().insertSheet(COMICS_TAB); sh.getRange(1, 1, 1, COMICS_WIDTH).setValues([COMICS_HEADERS.map(h => h[0] + '\n' + h[1])]); styleComicsSheet(); }
  return sh;
}
// Look of the Comics tab (sheet standard). Safe to re-run from the editor.
function styleComicsSheet() {
  const sh = ss_().getSheetByName(COMICS_TAB); if (!sh) return;
  try {
    const head = sh.getRange(1, 1, 1, COMICS_WIDTH);
    head.setValues([COMICS_HEADERS.map(h => '🔒 ' + h[0] + '\n' + h[1])]).setBackground('#E63946').setFontColor('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([COMICS_HEADERS.map(h => h[2])]);
    sh.setRowHeight(1, 46); sh.setFrozenRows(1); sh.setFrozenColumns(2);
    sh.getRange(2, 1, Math.max(1, sh.getMaxRows() - 1), COMICS_WIDTH).setNumberFormat('@').setFontSize(10).setVerticalAlignment('middle');
    [150, 110, 100, 160, 420, 200, 130, 80].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getRange(2, 1, Math.max(1, sh.getMaxRows() - 1), 1).setFontFamily('Roboto Mono').setFontColor('#757575');
  } catch (e) {}
}
function comicRows_() {
  const sh = comicsSheet_(false); if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, COMICS_WIDTH).getValues().map((r, i) => ({ row: i + 2, id: String(r[0]), player: String(r[1]), game: String(r[2]), title: String(r[3]), page: String(r[4]), votes: String(r[5] || '[]'), made: String(r[6]), deleted: String(r[7]) === 'yes' }));
}
// a page recipe from the browser → a safe, small JSON (only known fields, short texts, names instead of avatars)
function cleanComicPage_(p) {
  if (!p || typeof p !== 'object' || !Array.isArray(p.panels)) throw new Error('That comic page is empty.');
  const key = v => /^[a-z0-9][a-z0-9._-]{0,40}$/i.test(String(v || '')) ? String(v) : '', txt = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').slice(0, n || 120);
  const who = v => (v === 0 || v === 1 || v === 2 || v === 3) ? v : undefined;
  const out = { layout: key(p.layout) || 'slash3', mood: key(p.mood), title: txt(p.title, 60), key: key(p.key), variant: Math.max(0, Math.min(9, Number(p.variant) || 0)),
    players: (Array.isArray(p.players) ? p.players : []).slice(0, 4).map(x => txt(x && typeof x === 'object' ? x.name : x, 30)), panels: [] };
  if (Array.isArray(p.crowd)) out.crowd = p.crowd.slice(0, 3).map(x => txt(x && typeof x === 'object' ? x.name : x, 30));
  p.panels.slice(0, 5).forEach(q => {
    if (!q || typeof q !== 'object') return; const P = {};
    if (who(q.who) !== undefined) P.who = q.who; if (who(q.who2) !== undefined) P.who2 = q.who2;
    ['act', 'act2', 'pose', 'face', 'face2', 'cam', 'mood'].forEach(f => { if (key(q[f])) P[f] = key(q[f]); });
    ['lines', 'tricks', 'marks'].forEach(f => { if (Array.isArray(q[f])) P[f] = q[f].map(key).filter(Boolean).slice(0, 4); });
    if (q.sfx && q.sfx.text) P.sfx = { text: txt(q.sfx.text, 24), style: key(q.sfx.style) || 'impact' };
    if (q.bub && q.bub.text) P.bub = { text: txt(q.bub.text, 120), kind: key(q.bub.kind) || 'speech' };
    if (q.cap) P.cap = txt(q.cap, 80); if (q.sign) P.sign = txt(q.sign, 30);
    if (q.sepia) P.sepia = true; if (q.crowd) P.crowd = true; if (q.dir === -1) P.dir = -1;
    out.panels.push(P);
  });
  if (!out.panels.length) throw new Error('That comic page is empty.');
  const s = JSON.stringify(out); if (s.length > COMIC_MAX_CHARS_) throw new Error('That comic is too long.'); return s;
}
// 💾 save a comic into a player's book. game = 'maker' (needs the PIN) or the game id that made it.
function saveComic(name, page, pin, game) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  game = String(game || 'maker').replace(/[^a-z0-9_-]/gi, '').slice(0, 30) || 'maker';
  if (game === 'maker') checkPlayerPin_(name, pin);
  const json = cleanComicPage_(page), lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const rows = comicRows_(), today = today_();
    if (rows.filter(r => r.player === name && r.made.slice(0, 10) === today && !r.deleted).length >= COMIC_DAY_LIMIT_) throw new Error('The book is full for today — come back tomorrow!');
    const id = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), title = (JSON.parse(json).title || '').slice(0, 60);
    comicsSheet_(true).appendRow([id, name, game, title, json, '[]', Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'), '']);
    return { id: id, issue: rows.filter(r => r.player === name && !r.deleted).length + 1 };
  } finally { lock.releaseLock(); }
}
function comicVotes_(r) { try { const v = JSON.parse(r.votes || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
// 🏅 Comic of the day: most 👍 given today; no votes yet → the newest comic made today; none today → null
function comicOfDay_(rows, date) {
  const live = rows.filter(r => !r.deleted); if (!live.length) return null;
  const today = (r) => comicVotes_(r).filter(v => String(v).split('|')[1] === date).length;
  const voted = live.filter(r => today(r) > 0).sort((a, b) => today(b) - today(a) || (a.made < b.made ? 1 : -1));
  if (voted.length) return voted[0];
  const made = live.filter(r => r.made.slice(0, 10) === date).sort((a, b) => a.made < b.made ? 1 : -1);
  return made[0] || null;
}
function comicOut_(r, issues) { let page = null; try { page = JSON.parse(r.page); } catch (e) {} return { id: r.id, player: r.player, game: r.game, title: r.title, page: page, votes: comicVotes_(r).length, today: comicVotes_(r).filter(v => String(v).split('|')[1] === today_()).length, voters: comicVotes_(r).map(v => String(v).split('|')[0]), made: r.made, issue: issues[r.id] || 0 }; }
// 📚 everyone's books (newest first, last 300) + who voted today + the Comic of the day
function getComicBook() {
  const rows = comicRows_(), issues = {}, n = {};
  rows.filter(r => !r.deleted).forEach(r => { n[r.player] = (n[r.player] || 0) + 1; issues[r.id] = n[r.player]; });
  const date = today_(), cotd = comicOfDay_(rows, date), votedToday = {};
  rows.forEach(r => comicVotes_(r).forEach(v => { const [who, d] = String(v).split('|'); if (d === date) votedToday[who] = r.id; }));
  return { comics: rows.filter(r => !r.deleted).slice(-300).reverse().map(r => comicOut_(r, issues)), cotd: cotd ? cotd.id : '', votedToday: votedToday, today: date };
}
// 👍 one vote per player per day (not on your own comic); voting again the same day moves your 👍
function voteComic(name, id, pin) {
  checkPlayerPin_(name, pin);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const rows = comicRows_(), r = rows.find(x => x.id === String(id) && !x.deleted); if (!r) throw new Error('That comic is gone.');
    if (r.player === name) throw new Error('OWN: Ask the family to vote for yours!');
    const date = today_(), sh = comicsSheet_(false), tag = name + '|' + date;
    rows.forEach(x => { const v = comicVotes_(x); if (v.indexOf(tag) >= 0 && x.id !== r.id) sh.getRange(x.row, 6).setValue(JSON.stringify(v.filter(t => t !== tag))); });
    const v = comicVotes_(r); if (v.indexOf(tag) < 0) v.push(tag); sh.getRange(r.row, 6).setValue(JSON.stringify(v));
    return getComicBook();
  } finally { lock.releaseLock(); }
}
// 🗑️ the maker can take one of their own comics out of the book
function deleteComic(name, id, pin) {
  checkPlayerPin_(name, pin);
  const r = comicRows_().find(x => x.id === String(id) && !x.deleted); if (!r || r.player !== name) throw new Error('Only the owner can remove it.');
  comicsSheet_(false).getRange(r.row, 8).setValue('yes'); return getComicBook();
}
// Dashboard 📣 news: the Comic of the day
function comicNews_() {
  try { const rows = comicRows_(), c = comicOfDay_(rows, today_()); if (!c) return []; const issues = {}, n = {}; rows.filter(r => !r.deleted).forEach(r => { n[r.player] = (n[r.player] || 0) + 1; issues[r.id] = n[r.player]; });
    const o = comicOut_(c, issues); return [{ kind: 'comic', id: o.id, player: o.player, title: o.title, game: o.game, votes: o.today, issue: o.issue, page: o.page, at: o.made, route: 'collection' }]; } catch (e) { return []; }
}
// 🖼️ pin-2 (Aowu 2026-12-26 16:22): a player's code = their numbers ('2468') OR their four pictures ('p1293', the p says pictures). Everywhere the server asks for "pin" either one works.
// PlayerPIN_<name> / PlayerPIC_<name> = hashes, PlayerWAY_<name> = 'nums' / 'pics' when the player allows only that way ('' = both).
function codeKind_(code) { const m = /^(?:p\d{4}|\d{4,8})$/.exec(String(code == null ? '' : code)); return !m ? '' : m[0].charAt(0) === 'p' ? 'pics' : 'nums'; }
function codeFits_(name, code, st) {
  const kind = codeKind_(code), way = st['PlayerWAY_' + name] || '', saved = kind && st[(kind === 'pics' ? 'PlayerPIC_' : 'PlayerPIN_') + name];
  return !!saved && (!way || way === kind) && pinHash_(name, String(code)) === saved;
}
// ⏳ Admin PIN only: five DIFFERENT wrong tries = five minutes' wait, not even the right PIN opens it before. A player's door has no wait: after five the page goes back to a fresh Dashboard (Aowu 2026-12-26 17:22; PinDoor.html).
const TRIES_MAX = 5, TRIES_WAIT = 300;
function triesKey_(who) { return 'tries:' + pinHash_(who, 'tries'); }
function triesRead_(who) { try { return JSON.parse(CacheService.getScriptCache().get(triesKey_(who)) || '{}') || {}; } catch (e) { return {}; } }
function triesStop_(who) { const t = triesRead_(who).until || 0, left = t - Date.now(); if (left > 0) throw new Error('WAIT: Too many tries. The door opens again in ' + Math.max(1, Math.ceil(left / 60000)) + ' min.'); }
function triesWrong_(who, code) {
  const t = triesRead_(who), h = pinHash_(who, 'try|' + String(code)).slice(0, 12); let w = t.w || []; if (t.until || w.indexOf(h) >= 0) { if (!t.until) return; w = []; }
  w.push(h); const out = w.length >= TRIES_MAX ? { until: Date.now() + TRIES_WAIT * 1000 } : { w: w }; try { CacheService.getScriptCache().put(triesKey_(who), JSON.stringify(out), out.until ? TRIES_WAIT : 900); } catch (e) { }
}
function triesClear_(who) { try { CacheService.getScriptCache().remove(triesKey_(who)); } catch (e) { } }
function checkPlayerPin_(name, pin) {
  const st = getSettings_(); if (!hasPlayerPin_(name, st)) throw new Error('NOPIN: Choose a PIN first.');
  if (!codeFits_(name, pin, st)) throw new Error('PIN: That PIN is not right.');
}
function verifyPlayerPin(name, pin) {
  const st = getSettings_(); if (!hasPlayerPin_(name, st) ) return false;
  return codeFits_(name, pin, st);
}
// What a player's door has: which codes are made, which way they allow. Never a hash.
function getPlayerDoor(name) { const st = getSettings_(); return { nums: !!st['PlayerPIN_' + name], pics: !!st['PlayerPIC_' + name], way: st['PlayerWAY_' + name] || '', house: st['House_' + name] || '' }; }
function saveCode_(name, code, old, kind) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Pick a player first.');
  if (codeKind_(code) !== kind) throw new Error(kind === 'pics' ? 'PIN: Tap four pictures.' : 'A PIN is 4 to 8 numbers.');
  if (hasPlayerPin_(name)) checkPlayerPin_(name, old);
  saveSetting_((kind === 'pics' ? 'PlayerPIC_' : 'PlayerPIN_') + name, pinHash_(name, String(code)));
  return { ok: true };
}
// First code: nothing old needed. Changing it, or adding the other kind: a code the player has now.
function setPlayerPin(name, newPin, oldPin) { return saveCode_(name, newPin, oldPin, 'nums'); }
function setPlayerPics(name, pics, oldPin) { return saveCode_(name, pics, oldPin, 'pics'); }
function setPlayerWay(name, way, pin) {
  checkPlayerPin_(name, pin); way = way === 'nums' || way === 'pics' ? way : ''; const d = getPlayerDoor(name);
  if (way && !d[way]) throw new Error(way === 'pics' ? 'PIN: Make your picture story first.' : 'PIN: Make your numbers first.');   // never a door that nothing opens
  saveSetting_('PlayerWAY_' + name, way); return { ok: true, way: way };
}
function resetPlayerPin(name, adminPin) {
  if (!verifyAdminPin(adminPin)) throw new Error('The grown-up PIN is not right.');
  ['PlayerPIN_', 'PlayerPIC_', 'PlayerWAY_'].forEach(k => { if (k === 'PlayerPIN_' || getSettings_()[k + name]) saveSetting_(k + name, ''); });
  return { ok: true };
}

/* ---------- avatars ---------- */
function parseAvatar_(txt) {
  try { const a = JSON.parse(txt || ''); return cleanAvatar_(a); } catch (e) { return null; }
}
// owned (optional) = {lineId: steps}: when given, locked options are dropped.
// 🎭 as-2 Signature acts: free for everyone + the 'sigact' line (same keys + order as AvatarActing core-sig)
const SIG_ACTS_ = { free: ['victory', 'cheer', 'wave', 'flex'], line: ['sig.superstar', 'sig.power-up', 'sig.heart-burst', 'sig.genius', 'sig.ninja', 'sig.rockstar', 'sig.giant-hero', 'sig.flower-twirl', 'sig.moonwalk', 'sig.robot'] };
function cleanSig_(k, owned) { k = String(k || ''); if (SIG_ACTS_.free.indexOf(k) >= 0) return k; const i = SIG_ACTS_.line.indexOf(k); if (i < 0) return ''; return !owned || (owned.sigact || 0) > i ? k : ''; }
function cleanAvatar_(a, owned) {
  if (!a || typeof a !== 'object') return null;
  const out = {};
  Object.keys(AVATAR_OPTS).forEach(k => {
    const n = Math.floor(Number(a[k])), base = AVATAR_OPTS[k], extra = AVATAR_EXTRA[k] ? itemLine_(AVATAR_EXTRA[k]).steps.length : 0;
    let ok = n >= 0 && n < base + extra;
    if (k === 'skin' && n >= 11 && n < 23) { out[k] = n; return; }   // 🎨 rf-3: 12 more free skins sit after the unlockable ones (AK.SKINS 11–22)
    if (ok && n >= base && owned) ok = (owned[AVATAR_EXTRA[k]] || 0) > n - base;
    out[k] = ok ? n : 0;
  });
  const eq = {};
  EQUIP_SLOTS.forEach(slot => {
    const e = a.eq && a.eq[slot]; if (!e || typeof e !== 'object') return;
    const l = itemLine_(String(e.id)); if (!l || l.slot !== slot) return;
    const have = owned ? (owned[l.id] || 0) : l.steps.length, v = Math.floor(Number(e.v));
    if (!(have > 0)) return;
    if (l.rides) { const list = owned ? (owned.rides || []) : RIDE_ONS.map((r, i) => i); if (list.indexOf(v) === -1) return; eq[slot] = { id: l.id, v: v }; return; }
    const item = { id: l.id, v: v >= 0 && v < have ? v : have - 1 };
    if (l.parts) { item.o = {}; Object.keys(l.parts).forEach(p => { const i = Math.floor(Number(e.o && e.o[p])); const list = l.parts[p]; item.o[p] = i >= 0 && i < list.length && list[i][1] <= have ? i : 0; }); }
    if (e.c && typeof e.c === 'object' && (slot === 'costume' || slot === 'back')) { const a = HEX_.test(e.c.a) ? e.c.a : '', b = HEX_.test(e.c.b) ? e.c.b : ''; if (a || b) item.c = { a: a, b: b }; }   // 🎨 My colours
    eq[slot] = item;
  });
  if (Object.keys(eq).length) out.eq = eq;
  if (HEX_.test(a.accC)) out.accC = a.accC;
  if (HEX_.test(a.holdC)) out.holdC = a.holdC;   // 🎈 rf-3: the held extra's colour
  [['eye', 12], ['eyeC', 10], ['eyeP', 8], ['mou', 14], ['hold', 7]].forEach(([k, max]) => { const n = Math.floor(Number(a[k])); if (n > 0 && n < max) out[k] = n; });   // 😀 3d-face2: eye type · eye colour · inside the eye · mouth = AK.EYE_NAMES · EYE_COLS · PUPIL_NAMES · MOUTH_NAMES (missing = 0 = the classic face)
  const shapes = { fitlady: 'fem', ajumma: 'fem', dadbod: 'masc', fitdad: 'masc' };
  if (a.b3 && Object.keys(shapes).indexOf(a.s3) >= 0 && shapes[a.s3] === a.b3) out.s3 = a.s3;   // 🧍 3d-bs2: the body shape on top of Fem / Masc (ThreeChibiShapes)
  if (a.b3 === 'fem' || a.b3 === 'masc') out.b3 = a.b3;   // 🧍 3d-base1: the one Tripo body (Fem / Masc) every 3D game wears (ThreeChibi CH.baseOf)
  const sig = cleanSig_(a.sig, owned); if (sig) out.sig = sig;   // 🎭 as-2
  if (a.cw && typeof cleanCraftWear_ === 'function') { const cw = cleanCraftWear_(a.cw); if (cw) out.cw = cw; }   // 🏭 crafted wear (ArtifactoryCode.gs, af-1)
  return out;
}
function getRoomData(player) {
  const players = activePlayers_(listProfilesFull()), st = getSettings_();
  const mine = player && players.some(p => p.Name === player) ? itemsFor_(player, players) : { owned: {}, ways: {} };
  return {
    players: players.map(p => ({ Name: p.Name, Age: p.Age || '', avatar: parseAvatar_(st['Avatar_' + p.Name]), hasPin: hasPlayerPin_(p.Name, st), house: st['House_' + p.Name] || '' })),
    titles: titlesData_(players), settings: publicSettings_(st), player: player || '',
    room: ROOM_KEYS.indexOf(st['Room_' + player]) !== -1 ? st['Room_' + player] : '',
    items: { lines: itemMeta_(), owned: mine.owned, ways: mine.ways, seen: player ? seenFor_(st, player) : {} },
    myVisited: !!(player && st['LastVisit_' + player]),   // false = never opened My Room yet (the room page shows a hint)
    messy: messyRooms_(st, players),
  };
}
// How many things lie around in each player's room right now (only messy rooms are listed).
function messyRooms_(st, players) {
  const now = Date.now(), out = {};
  players.forEach(p => { const n = messOf_(st, p.Name, now); if (n) out[p.Name] = n; });
  return out;
}
// Saving needs the player's PIN (set one first with setPlayerPin). Locked items are dropped.
function saveAvatar(name, avatar, pin) {
  const players = activePlayers_(listProfilesFull());
  if (!name || !players.some(p => p.Name === name)) throw new Error('Pick a player first.');
  checkPlayerPin_(name, pin);
  const clean = cleanAvatar_(avatar, itemsFor_(name, players).owned);
  if (clean && typeof artWear_ === 'function') { const cw = artWear_(name, avatar && avatar.cw); if (cw) clean.cw = cw; else delete clean.cw; }   // 🏭 only crafted things you own (af-1)
  if (!clean) throw new Error('Bad avatar.');
  if (avatar.eye === undefined && avatar.eyeC === undefined && avatar.eyeP === undefined && avatar.mou === undefined) { const old = parseAvatar_(getSettings_()['Avatar_' + name]) || {}; ['eye', 'eyeC', 'eyeP', 'mou'].forEach(k => { if (old[k]) clean[k] = old[k]; }); }   // 😀 3d-face2: an editor that doesn't know the face pick keeps it
  if (!clean.b3) { const old = parseAvatar_(getSettings_()['Avatar_' + name]); if (old && old.b3) { clean.b3 = old.b3; if (old.s3) clean.s3 = old.s3; } }
  else if (!clean.s3 && avatar.s3 === undefined) { const old = parseAvatar_(getSettings_()['Avatar_' + name]); if (old && old.b3 === clean.b3 && old.s3) clean.s3 = old.s3; }   // 🧍 3d-base1: an avatar editor that doesn't know b3 keeps the body pick
  saveSettings({ ['Avatar_' + name]: JSON.stringify(clean) });
  return clean;
}
// 🧍 av-own1 (🧳 Avateer): one player's Avatar Room avatar as it is NOW (a game that has no other data to load asks this on every open). null = nobody / no avatar yet.
function getMyAvatar(name) {
  if (!name || !activePlayers_(listProfilesFull()).some(p => p.Name === name)) return null;
  return parseAvatar_(getSettings_()['Avatar_' + name]);
}
// 🧍 3d-base1 (🧊 3DKit): the kid's ONE 3D body pick (ThreeChibi CH.basePick / CH.baseSet) → kept in their avatar record so every device + every 3D game wears it.
// No PIN (same as Avateer's mirror: a look pick, not an avatar edit) · only the b3 field changes · no avatar record yet → nothing saved (the pick stays on that device).
function saveBody3d(name, build, shape) {   // shape '' / missing = the plain body
  if (build !== 'fem' && build !== 'masc') throw new Error('Bad body.');
  if (shape && cleanAvatar_({ b3: build, s3: shape }).s3 !== shape) throw new Error('Bad body shape.');
  const players = activePlayers_(listProfilesFull());
  if (!name || !players.some(p => p.Name === name)) throw new Error('Pick a player first.');
  const st = getSettings_(), txt = st['Avatar_' + name]; let a = null;
  try { a = JSON.parse(txt || ''); } catch (e) { a = null; }
  if (!a || typeof a !== 'object') return { saved: false, b3: build };
  if (a.b3 === build && (a.s3 || '') === (shape || '')) return { saved: true, b3: build };
  a.b3 = build; if (shape) a.s3 = shape; else delete a.s3;
  saveSettings({ ['Avatar_' + name]: JSON.stringify(a) });
  return { saved: true, b3: build };
}
function saveRoomPick(name, room) {
  if (ROOM_KEYS.indexOf(room) === -1) throw new Error('Unknown room.');
  if (name) saveSettings({ ['Room_' + name]: room });
  return { room: room };
}

/* ============ MY ROOM: each player's own room (decorate with a PIN, visit, gifts, tidy up) ============ */
// Settings: MyRoom_<Name> = {wall, floor, music, items:[{id,x,y}]}, Gifts_<Name> = [{id,from,kind,at,opened}],
// LastVisit_<Name> = when the owner last came in (ms), Tidy_<Name> = {by, at} (a visitor tidied up).
const MYROOM_N = 10;
// id: [w, d, step of the 'furni' line needed (0 = free), blocks the floor?]
const FURNI_DEFS = {
  bed: [2, 2, 0, 1], sofa: [1, 3, 0, 1], table: [2, 2, 0, 1], tv: [2, 1, 0, 1], shelf: [1, 2, 0, 1], rug: [3, 3, 0, 0], plant: [1, 1, 0, 1],
  teddy: [1, 1, 0, 1], lamp: [1, 1, 0, 1], toybox: [1, 1, 0, 1], desk: [2, 1, 0, 1], ball: [1, 1, 0, 1],
  trophycab: [1, 2, 1, 1], beanbag: [1, 1, 2, 1], arcade: [1, 1, 3, 1], aquarium: [2, 1, 4, 1], dinolamp: [1, 1, 5, 1], rocketbed: [2, 2, 6, 1], slide: [2, 1, 7, 1], disco: [1, 1, 8, 0],
  // rf-1b: the RoomProps things (Room.html NEW_FURNI), all free
  rocker: [1, 1, 0, 1], cushion: [1, 1, 0, 1], wardrobe: [1, 2, 0, 1], fireplace: [2, 1, 0, 1], tub: [2, 1, 0, 1], hammock: [3, 1, 0, 1], throne: [1, 1, 0, 1], fridge: [1, 1, 0, 1],
  kitchen: [2, 1, 0, 1], popcorn: [1, 1, 0, 1], trampoline: [2, 2, 0, 1], swing: [2, 1, 0, 1], tent: [2, 2, 0, 1], blocks: [1, 1, 0, 1], dollhouse: [1, 1, 0, 1], horse: [1, 1, 0, 1],
  train2: [1, 1, 0, 1], piano: [2, 1, 0, 1], drums: [2, 1, 0, 1], guitar: [1, 1, 0, 1], mic: [1, 1, 0, 1], speaker: [1, 1, 0, 1], easel: [1, 1, 0, 1], globe: [1, 1, 0, 1],
  telescope: [1, 1, 0, 1], clock: [1, 1, 0, 1], rocket: [1, 1, 0, 1], console: [3, 1, 0, 1], pod: [1, 3, 0, 1], ufo: [2, 2, 0, 1], palm: [1, 1, 0, 1], tree: [1, 1, 0, 1],
  bamboo: [1, 1, 0, 1], flowers: [1, 1, 0, 1], mushroom: [1, 1, 0, 1], cactus: [1, 1, 0, 1], rock: [1, 1, 0, 1], log: [2, 1, 0, 1], pond: [3, 2, 0, 1], fountain: [2, 2, 0, 1],
  sprout: [1, 1, 0, 1], lantern: [1, 1, 0, 1], crystal: [1, 1, 0, 1], orb: [1, 1, 0, 1], castle: [1, 1, 0, 1], cauldron: [1, 1, 0, 1],
};
const MYROOM_WALLS = 9, MYROOM_FLOORS = 8;             // the last 3 walls / 2 floors come from the 'roomstyle' line
const MYROOM_TUNES = ['house', 'jungle', 'space', 'fantasy', 'concert'];
const GIFT_KINDS = { flower: '🌸', candy: '🍬', heart: '💖', balloon: '🎈', cake: '🎂', star: '⭐' };
const GIFTS_PER_DAY = 3;
const STARTER_ROOM = { wall: 0, floor: 0, music: 'house', items: [{ id: 'rug', x: 3, y: 3 }, { id: 'bed', x: 7, y: 0 }, { id: 'plant', x: 0, y: 0 }, { id: 'table', x: 6, y: 6 }, { id: 'teddy', x: 1, y: 7 }] };
function jsonSetting_(st, key, fallback) { try { const v = JSON.parse(st[key] || ''); return v == null ? fallback : v; } catch (e) { return fallback; } }
// Keeps only things the owner has unlocked, inside the room and not on top of each other.
function cleanMyRoom_(layout, owned, made) {
  layout = layout || {};
  const furni = (owned || {}).furni || 0, style = (owned || {}).roomstyle || 0, out = { items: [] };
  const w = Math.floor(Number(layout.wall)), f = Math.floor(Number(layout.floor));
  out.wall = w >= 0 && w < MYROOM_WALLS && (w < 6 || style > w - 6) ? w : 0;
  out.floor = f >= 0 && f < MYROOM_FLOORS && (f < 6 || style > 3 + f - 6) ? f : 0;
  out.music = MYROOM_TUNES.indexOf(layout.music) !== -1 ? layout.music : 'house';
  const taken = {};
  (Array.isArray(layout.items) ? layout.items : []).slice(0, 45).forEach(it => {
    const cr = it && String(it.id || '').indexOf('cr:') === 0 ? (made || []).find(c => 'cr:' + c.id === it.id) : null;   // Workshop things the owner has
    if (cr && placeOf_(cr.type, cr.look).wall) return;                                     // wall things live in layout.walls
    const d = cr ? placeOf_(cr.type, cr.look).fp.concat([0, 1]) : FURNI_DEFS[it && it.id]; if (!d || (d[2] && furni < d[2])) return;
    const x = Math.floor(Number(it.x)), y = Math.floor(Number(it.y)), r = Number(it.r) === 1 ? 1 : 0;
    const w = r ? d[1] : d[0], dd = r ? d[0] : d[1];                       // turned things swap their width and depth
    if (!(x >= 0 && y >= 0 && x + w <= MYROOM_N && y + dd <= MYROOM_N)) return;
    if (d[3]) { for (let i = x; i < x + w; i++) for (let j = y; j < y + dd; j++) if (taken[i + ',' + j]) return; for (let i = x; i < x + w; i++) for (let j = y; j < y + dd; j++) taken[i + ',' + j] = 1; }
    out.items.push(r ? { id: it.id, x: x, y: y, r: 1 } : { id: it.id, x: x, y: y });
  });
  // wall spots 0-5 (paintings, mirrors, wall clocks) and the window (6, curtains only); one thing per spot
  out.walls = []; const used = {};
  (Array.isArray(layout.walls) ? layout.walls : []).slice(0, WALL_SPOTS).forEach(w => {
    const cr = w && (made || []).find(c => 'cr:' + c.id === w.id), spot = Math.floor(Number(w && w.s));
    if (!cr || !(spot >= 0 && spot < WALL_SPOTS) || used[spot]) return;
    const pl = placeOf_(cr.type, cr.look); if (!pl.wall || (spot === 6) !== !!pl.window) return;
    used[spot] = 1; out.walls.push({ id: w.id, s: spot });
  });
  return out;
}
// How messy a room is: nobody has tidied since the owner was last here a day or more ago.
// A room its owner has never opened starts a little messy (2 things), so kids find out about tidying.
function messOf_(st, owner, now) {
  const last = Number(st['LastVisit_' + owner]) || 0, tidy = jsonSetting_(st, 'Tidy_' + owner, null);
  if (tidy && Number(tidy.at) > last) return 0;
  if (!last) return 2;
  if (now - last < 86400000) return 0;
  return Math.min(5, Math.floor((now - last) / 86400000)) * 2;
}
// Everything to draw one player's room. When the owner opens it, it counts as their visit.
function getMyRoom(owner, viewer) {
  const players = activePlayers_(listProfilesFull());
  if (!players.some(p => p.Name === owner)) throw new Error('No room for that player.');
  const st = getSettings_(), now = Date.now(), mine = viewer === owner;
  const saved = jsonSetting_(st, 'MyRoom_' + owner, null);
  const made = creationsFor_(owner);
  const layout = saved ? cleanMyRoom_(saved, itemsFor_(owner, players).owned, made) : STARTER_ROOM;
  const allGifts = jsonSetting_(st, 'Gifts_' + owner, []), gifts = allGifts.filter(g => !g.opened);
  const mailOld = allGifts.filter(g => g.opened).slice(-8).reverse().map(g => ({ from: g.from, label: g.label || g.kind, icon: GIFT_KINDS[g.kind] || (g.kind === 'creation' ? '🔨' : '🎁'), at: g.at }));
  const mess = messOf_(st, owner, now), tidy = jsonSetting_(st, 'Tidy_' + owner, null);
  const lastVisit = Number(st['LastVisit_' + owner]) || 0;
  // trophy shelf: Titles earned, family records held, badges
  const titles = titlesFor_(owner, players).map(id => (TITLE_DEFS.find(t => t.id === id) || {}).icon).filter(Boolean).filter((x, i) => i > 0);
  let records = 0; const boards = allBoards_(players);
  Object.keys(boards).forEach(g => boards[g].levels.forEach(l => { if (l.top[0] && l.top[0].name === owner) records++; }));
  let badges = 0; progressRows_().forEach(r => { if (r.Name === owner) badges += String(r.Tokens || '').split(',').map(t => t.trim()).filter(Boolean).length; });
  const out = { owner: owner, mine: mine, layout: layout, decorated: !!saved, mess: mess, shelf: { titles: titles.slice(0, 12), records: records, badges: badges },
    gifts: mine ? gifts : [], giftCount: gifts.length, mailOld: mine ? mailOld : [],
    firstVisit: mine && !lastVisit,
    tidiedBy: mine && tidy && Number(tidy.at) > lastVisit && tidy.by !== owner ? tidy.by : '', giftsLeft: viewer ? giftsLeft_(st, viewer) : 0,
    made: made.map(c => ({ id: c.id, type: c.type, name: c.name, look: c.look, maker: c.maker })) };
  if (mine) saveSetting_('LastVisit_' + owner, String(now));
  else if (viewer && players.some(p => p.Name === viewer)) {
    const d = dailyRoom_(st, viewer, today_()); d.visited = d.visited || [];
    if (d.visited.indexOf(owner) === -1) { d.visited.push(owner); saveSetting_('Daily_' + viewer, JSON.stringify(d)); safeRecordFeats_(viewer, 'room', { visits: 1 }); }
  }
  return out;
}
// Decorating needs the owner's PIN.
function saveMyRoom(name, layout, pin) {
  const players = activePlayers_(listProfilesFull());
  if (!name || !players.some(p => p.Name === name)) throw new Error('Pick a player first.');
  checkPlayerPin_(name, pin);
  const clean = cleanMyRoom_(layout, itemsFor_(name, players).owned, creationsFor_(name));
  saveSettings({ ['MyRoom_' + name]: JSON.stringify(clean) });
  safeRecordFeats_(name, 'room', { placed: clean.items.length });
  return clean;
}
function giftsLeft_(st, name) { const d = dailyRoom_(st, name, today_()); return Math.max(0, GIFTS_PER_DAY - (d.giftsSent || 0)); }
function sendGift(from, to, kind) {
  const players = activePlayers_(listProfilesFull());
  if (!players.some(p => p.Name === from) || !players.some(p => p.Name === to)) throw new Error('Pick a player first.');
  if (from === to) throw new Error('Send gifts to someone else 🙂');
  if (!GIFT_KINDS[kind]) throw new Error('Unknown gift.');
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const st = getSettings_();
    if (giftsLeft_(st, from) <= 0) throw new Error('That\'s ' + GIFTS_PER_DAY + ' gifts today — more tomorrow! 💝');
    const list = jsonSetting_(st, 'Gifts_' + to, []);
    list.push({ id: String(Date.now()) + Math.floor(Math.random() * 1000), from: from, kind: kind, at: Date.now(), opened: false });
    while (list.length > 30) { const i = list.findIndex(g => g.opened); list.splice(i >= 0 ? i : 0, 1); }
    const d = dailyRoom_(st, from, today_()); d.giftsSent = (d.giftsSent || 0) + 1;
    saveSettings({ ['Gifts_' + to]: JSON.stringify(list), ['Daily_' + from]: JSON.stringify(d) });
    safeRecordFeats_(from, 'room', { gifts: 1 }); safeRecordFeats_(to, 'room', { received: 1 });
    return { ok: true, left: GIFTS_PER_DAY - d.giftsSent };
  } finally { lock.releaseLock(); }
}
function openGift(owner, id) {
  const st = getSettings_(), list = jsonSetting_(st, 'Gifts_' + owner, []), g = list.find(x => x.id === String(id));
  if (!g) throw new Error('That gift is gone.');
  g.opened = true; saveSetting_('Gifts_' + owner, JSON.stringify(list));
  return { from: g.from, kind: g.label || g.kind, icon: GIFT_KINDS[g.kind] || (g.kind === 'creation' ? '🔨' : '🎁') };
}
// A visitor (or the owner) tidied every mess away.
function tidyRoom(viewer, owner) {
  const players = activePlayers_(listProfilesFull());
  if (!players.some(p => p.Name === viewer) || !players.some(p => p.Name === owner)) throw new Error('Pick a player first.');
  const st = getSettings_();
  if (!messOf_(st, owner, Date.now())) return { ok: true, already: true };
  saveSetting_('Tidy_' + owner, JSON.stringify({ by: viewer, at: Date.now() }));
  if (viewer !== owner) safeRecordFeats_(viewer, 'room', { cleans: 1 });
  return { ok: true };
}

/* ============ FEEDBACK: "💬 Tell us!" from any page (kids + parents) ============ */
// Feedback tab (one row per message). The Admin page lists them with a status and a reply; the player sees
// replies the next time they open "Tell us". A "Feedback Log.md" next to the spreadsheet in Drive is rewritten
// after every message, so Claude can read it from the Drive folder in a later session and summarise it.
const FEEDBACK_TAB = 'Feedback';
const FEEDBACK_HEADERS = [
  ['ID', 'id', 'Made by the app'],
  ['When', 'when', 'yyyy-MM-dd HH:mm'],
  ['Player', 'player', 'Who sent it ("" = a grown-up on the Dashboard with no player picked)'],
  ['Kind', 'kind', 'bug / idea / wish / love / notok'],
  ['Mood', 'mood', '0 😢 · 1 😕 · 2 😐 · 3 😊 · 4 😍 (empty = not picked)'],
  ['Message', 'text', 'What they wrote or said (max 1000 letters)'],
  ['Page', 'page', 'Where they were'],
  ['Game', 'game', 'GameID, if they were in a game'],
  ['Level', 'level', 'Level / stage, if any'],
  ['Device', 'device', 'Screen size + browser'],
  ['Status', 'status', 'new / seen / fixed (set on the Admin page)'],
  ['Reply', 'reply', 'Answer shown to the player'],
  ['Updated', 'updated', 'yyyy-MM-dd HH:mm of the last status / reply change'],
  ['Fixed by', 'by', 'Which chat fixed or looked at it + its round (from "Feedback Marks.md", fbm-1)'],
];
const FEEDBACK_WIDTH = FEEDBACK_HEADERS.length;
const FEEDBACK_KINDS = { bug: '🐞 Something\'s broken', idea: '💡 Idea', wish: '🎮 New game wish', love: '😊 It\'s great', notok: '😕 Not OK' };
const FEEDBACK_MOODS = ['😢', '😕', '😐', '😊', '😍'];
const FEEDBACK_STATUS = ['new', 'seen', 'fixed'];
const FEEDBACK_PER_DAY = 20;
const FEEDBACK_LOG_NAME = 'Feedback Log.md';
function feedbackSheet_() {
  let sh = ss_().getSheetByName(FEEDBACK_TAB);
  if (!sh) {
    sh = ss_().insertSheet(FEEDBACK_TAB);
    sh.getRange(1, 1, 1, FEEDBACK_WIDTH).setValues([FEEDBACK_HEADERS.map(h => h[0] + '\n' + h[1])]);
    styleFeedbackSheet();
  }
  feedbackHeadOk_(sh);
  return sh;
}
// fbm-1: tabs made before the "Fixed by" column get its header (once per run; adds columns if the tab was trimmed).
let FB_HEAD_OK_ = false;
function feedbackHeadOk_(sh) {
  if (FB_HEAD_OK_ || !sh) return;
  FB_HEAD_OK_ = true;
  try {
    if (sh.getMaxColumns && sh.getMaxColumns() < FEEDBACK_WIDTH) sh.insertColumnsAfter(sh.getMaxColumns(), FEEDBACK_WIDTH - sh.getMaxColumns());
    const h = FEEDBACK_HEADERS[FEEDBACK_WIDTH - 1], c = sh.getRange(1, FEEDBACK_WIDTH);
    if (!String(c.getValue ? c.getValue() : '')) c.setValue('✏️ ' + h[0] + '\n' + h[1]);
  } catch (e) { Logger.log('Feedback head: ' + e.message); }
}
// Look of the Feedback tab (sheet standard). Safe to re-run from the editor.
function styleFeedbackSheet() {
  const sh = ss_().getSheetByName(FEEDBACK_TAB);
  if (!sh) return;
  try {
    const head = sh.getRange(1, 1, 1, FEEDBACK_WIDTH);
    head.setValues([FEEDBACK_HEADERS.map((h, i) => (i < 10 ? '🔒 ' : '✏️ ') + h[0] + '\n' + h[1])])
      .setBackground('#0F766E').setFontColor('#FFFFFF').setFontWeight('bold')
      .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([FEEDBACK_HEADERS.map(h => h[2])]);
    sh.setRowHeight(1, 46); sh.setFrozenRows(1); sh.setFrozenColumns(3);
    sh.getRange(2, 1, sh.getMaxRows() - 1, FEEDBACK_WIDTH).setNumberFormat('@').setFontSize(10).setVerticalAlignment('middle').setWrap(false);
    sh.getRange(2, 6, sh.getMaxRows() - 1, 1).setWrap(true);
    [150, 120, 90, 80, 55, 320, 110, 110, 70, 150, 70, 240, 120, 170].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getRange(2, 1, sh.getMaxRows() - 1, 1).setFontFamily('Roboto Mono').setFontColor('#757575');
    sh.getBandings().forEach(b => b.remove());
    sh.getRange(1, 1, sh.getMaxRows(), FEEDBACK_WIDTH).applyRowBanding().setHeaderRowColor('#0F766E').setFirstRowColor('#FFFFFF').setSecondRowColor('#E6FFFA');
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET)
      .filter(p => String(p.getDescription()).indexOf('🔒 STEAM Playground') === 0).forEach(p => p.remove());
    sh.protect().setDescription('🔒 STEAM Playground — Feedback (app managed; Status + Reply are set on the Admin page)').setWarningOnly(true);
  } catch (e) {
    Logger.log('styleFeedbackSheet: ' + e.message);
  }
}
function feedbackRows_() {
  const sh = ss_().getSheetByName(FEEDBACK_TAB);
  if (!sh || sh.getLastRow() < 2) return [];
  feedbackHeadOk_(sh);
  return sh.getRange(2, 1, sh.getLastRow() - 1, FEEDBACK_WIDTH).getValues().map((r, i) => {
    const o = { row: i + 2 }; FEEDBACK_HEADERS.forEach((h, j) => { o[h[1]] = r[j] instanceof Date ? Utilities.formatDate(r[j], Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') : String(r[j] === undefined ? '' : r[j]); });
    return o;
  }).filter(o => o.id);
}
function cleanText_(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max); }
// fb = {player, kind, mood, text, page, game, level, device}
let FB_LAST_ = 0;   // (sendFeedback: last id time)
function sendFeedback(fb) {
  fb = fb || {};
  const kind = FEEDBACK_KINDS[fb.kind] ? fb.kind : '';
  if (!kind) throw new Error('Pick what kind of message it is 🙂');
  const players = activePlayers_(listProfilesFull());
  const player = players.some(p => p.Name === fb.player) ? fb.player : '';
  const mood = Number(fb.mood), moodOk = Number.isInteger(mood) && mood >= 0 && mood < FEEDBACK_MOODS.length;
  const text = cleanText_(fb.text, 1000);
  if (!text && !moodOk && kind !== 'love') throw new Error('Tell us a little more — type, talk, or pick a face 🙂');
  // 💬 fb-ph1: the phone sends its own note id (cid) — a resend of the same note (no-hang guard, a 2nd tap) gets the first answer back, never a 2nd row
  const cid = /^[A-Za-z0-9-]{6,40}$/.test(String(fb.cid || '')) ? String(fb.cid) : '', cache = CacheService.getScriptCache();
  if (cid) { const was = cache.get('fbcid:' + cid); if (was) return { ok: true, id: was, again: true }; }
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  let row;
  try {
    if (cid) { const was = cache.get('fbcid:' + cid); if (was) return { ok: true, id: was, again: true }; }   // the copy that waited for the lock
    const sh = feedbackSheet_(), day = today_();
    if (player && feedbackRows_().filter(r => r.player === player && r.when.indexOf(day) === 0).length >= FEEDBACK_PER_DAY) throw new Error('That\'s a lot of messages today — thank you! Send more tomorrow 💖');
    const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
    let t = Date.now(); if (t <= FB_LAST_) t = FB_LAST_ + 1; FB_LAST_ = t;   // sort-b3t: ids never repeat (2 notes in the same ms got the same id 1 time in ~5 on fast CI → 'marks' tests failed)
    row = ['FB' + t + Math.floor(Math.random() * 100), now, player, kind, moodOk ? String(mood) : '', text,
      cleanText_(fb.page, 40), cleanText_(fb.game, 40), cleanText_(fb.level, 40), cleanText_(fb.device, 120), 'new', '', now, ''];
    sh.getRange(sh.getLastRow() + 1, 1, 1, FEEDBACK_WIDTH).setNumberFormat('@').setValues([row]);
    try { if (cid) cache.put('fbcid:' + cid, row[0], 21600); cache.put('fb_dirty', '1', 21600); } catch (e) { }
  } finally { lock.releaseLock(); }
  // 💬 fb-ph1 (Aowu 2026-12-17 "Tell us on mobile has a server problem"): answer the phone NOW — the Drive work (Feedback Marks +
  // the whole Feedback Log rewrite) used to run inside this tap and could pass the phone's 25 s wait. It now runs in tidyFeedback()
  // (the page calls it quietly right after this answer; the offline door calls it after a push; the Admin list calls it too).
  return { ok: true, id: row[0] };
}
// 💬 fb-ph1: the slow Drive part of Tell us, never inside a kid's tap. Applies Feedback Marks (file read at most once a minute)
// and rewrites Feedback Log.md when a note came in or a mark changed something. Safe to call often; quiet on errors.
function tidyFeedback() {
  const cache = CacheService.getScriptCache(), out = { applied: 0, log: false };
  if (!cache.get('fb_marks_at')) {
    cache.put('fb_marks_at', '1', 60);
    try { out.applied = applyFeedbackMarks_().applied.length; } catch (e) { Logger.log('Feedback Marks: ' + e.message); }
  }
  if (!out.applied && cache.get('fb_dirty')) {   // (applyFeedbackMarks_ already rewrote the log when it applied one)
    cache.remove('fb_dirty');   // cleared BEFORE the rows are read: a note that lands meanwhile sets it again
    out.log = writeFeedbackLog_();
    if (!out.log) cache.put('fb_dirty', '1', 21600);
  }
  return out;
}
// The player's own last messages with any reply ("📬 Replies for you"). fb-ph1: read only — no Drive, no lock (marks: tidyFeedback).
function getMyFeedback(player) {
  if (!player) return [];
  return feedbackRows_().filter(r => r.player === player).slice(-8).reverse()
    .map(r => ({ id: r.id, when: r.when, kind: r.kind, text: r.text, status: r.status || 'new', reply: r.reply, by: r.by || '' }));
}
// Admin page: every message, newest first (needs the Admin PIN).
function getFeedbackList(pin) {
  if (!verifyAdminPin(pin)) throw new Error('Wrong Admin PIN.');
  let marks = null;
  try { marks = applyFeedbackMarks_(); } catch (e) { Logger.log('Feedback Marks: ' + e.message); }
  try { const c = CacheService.getScriptCache(); if (c.get('fb_dirty') && !(marks && marks.applied.length)) { c.remove('fb_dirty'); if (!writeFeedbackLog_()) c.put('fb_dirty', '1', 21600); } } catch (e) { }   // 💬 fb-ph1
  const rows = feedbackRows_().reverse();
  return { rows: rows.map(r => { delete r.row; return r; }), kinds: FEEDBACK_KINDS, moods: FEEDBACK_MOODS,
    marks: marks ? { applied: marks.applied.length, skipped: marks.skipped.length } : null };
}
function setFeedbackStatus(pin, id, status, reply) {
  if (!verifyAdminPin(pin)) throw new Error('Wrong Admin PIN.');
  if (FEEDBACK_STATUS.indexOf(status) === -1) throw new Error('Unknown status.');
  const r = feedbackRows_().find(x => x.id === String(id));
  if (!r) throw new Error('That message is gone.');
  const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  ss_().getSheetByName(FEEDBACK_TAB).getRange(r.row, 11, 1, 3).setNumberFormat('@').setValues([[status, reply == null ? r.reply : cleanText_(reply, 500), now]]);
  writeFeedbackLog_();
  return { ok: true, status: status, reply: reply == null ? r.reply : cleanText_(reply, 500), updated: now };
}
// Rewrites "Feedback Log.md" in the spreadsheet's Drive folder. Never blocks a save (Drive can be slow or not allowed).
function feedbackLogText_(rows) {
  const open = rows.filter(r => r.status !== 'fixed'), count = k => rows.filter(r => r.kind === k).length;
  const line = r => '- **[' + (r.status || 'new') + ']** ' + r.when + ' · ' + (r.player || 'grown-up') + ' · ' + (FEEDBACK_KINDS[r.kind] || r.kind)
    + (r.mood !== '' ? ' ' + (FEEDBACK_MOODS[Number(r.mood)] || '') : '') + ' · ' + [r.page, r.game, r.level].filter(Boolean).join(' / ')
    + (r.text ? '\n  > ' + r.text.replace(/\n+/g, ' ') : '') + (r.reply ? '\n  ↳ Reply: ' + r.reply.replace(/\n+/g, ' ') : '') + (r.by ? '\n  ✅ by ' + r.by : '') + '\n  `' + r.id + '` · ' + r.device;
  return '# STEAM Playground — Feedback Log\n\nRewritten by the app after every message (' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') + '). '
    + 'Source of truth: the **Feedback** tab. Status is set on the Admin page — or by a chat: add a line to **' + FEEDBACK_MARKS_NAME + '** (fbm-1).\n\n'
    + '| Open (new + seen) | Fixed | 🐞 Broken | 💡 Ideas | 🎮 Game wishes | 😊 Great | 😕 Not OK |\n|---|---|---|---|---|---|---|\n'
    + '| ' + open.length + ' | ' + (rows.length - open.length) + ' | ' + count('bug') + ' | ' + count('idea') + ' | ' + count('wish') + ' | ' + count('love') + ' | ' + count('notok') + ' |\n\n'
    + '## Open — newest first\n\n' + (open.length ? open.slice().reverse().slice(0, 150).map(line).join('\n') : '_Nothing open._') + '\n\n'
    + '## Fixed (last 50)\n\n' + (rows.length - open.length ? rows.filter(r => r.status === 'fixed').reverse().slice(0, 50).map(line).join('\n') : '_None yet._') + '\n';
}
function writeFeedbackLog_() {
  try {
    const text = feedbackLogText_(feedbackRows_());
    const folder = DriveApp.getFileById(SHEET_ID).getParents().next();
    const it = folder.getFilesByName(FEEDBACK_LOG_NAME);
    if (it.hasNext()) it.next().setContent(text); else folder.createFile(FEEDBACK_LOG_NAME, text, MimeType.PLAIN_TEXT);
    return true;
  } catch (e) { Logger.log('Feedback Log not written: ' + e.message); return false; }
}

/* ---- fbm-1 💬 Feedback Marks: Claude chats mark Tell us notes through Drive (Aowu 2026-12-04 07:13 "go") ----
   "Feedback Marks.md" sits next to "Feedback Log.md". A chat that fixed or looked at a note adds ONE line under
   "📥 To apply":   - FB179448019519839 · fixed · ✨ Polish chat · 24g c78f7ea · Same buttons everywhere now 🙂
   (ID · seen|fixed · who · round + commit · optional reply for the kid). The app applies the lines (💬 fb-ph1: in tidyFeedback, at most
   once a minute, never inside the kid's tap) after someone sends a message, opens 💬 Tell us (📬 Your messages) or opens the Admin feedback list, then moves them to
   "✅ Applied" (or "⚠️ Skipped" with the reason). Chats can only set seen / fixed, never move a fixed note back,
   and their reply only fills an EMPTY reply — the Admin page always wins. */
const FEEDBACK_MARKS_NAME = 'Feedback Marks.md';
const FEEDBACK_MARKS_KEEP = 200;
function feedbackMarksFile_() {
  const folder = DriveApp.getFileById(SHEET_ID).getParents().next();
  const it = folder.getFilesByName(FEEDBACK_MARKS_NAME);
  return it.hasNext() ? it.next() : null;
}
// Splits the file into its 3 lists. Lines in "To apply" that start with "- " are marks; anything else there is kept as text.
function parseFeedbackMarks_(text) {
  const out = { todo: [], skipped: [], applied: [] };
  let sec = '';
  String(text || '').split(/\r?\n/).forEach(line => {
    const l = line.trim();
    if (/^#{2,}\s/.test(l)) { sec = /apply/i.test(l) ? 'todo' : /skip/i.test(l) ? 'skipped' : /applied/i.test(l) ? 'applied' : ''; return; }
    if (!sec || l.indexOf('- ') !== 0) return;
    if (sec !== 'todo') { out[sec].push(l); return; }
    const parts = l.slice(2).split(/\s+·\s+/).map(s => s.replace(/^`|`$/g, '').trim());
    const st = String(parts[1] || '').toLowerCase();
    out.todo.push({ line: l, id: parts[0] || '', status: /fix/.test(st) ? 'fixed' : /seen|look|on it/.test(st) ? 'seen' : '',
      by: parts[2] || '', round: parts[3] || '', reply: parts.slice(4).join(' · ') });
  });
  return out;
}
function feedbackMarksText_(P) {
  const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  return '# 💬 Feedback Marks — chats mark Tell us notes here\n\n'
    + 'Read by the app (fbm-1). Last applied ' + now + '. A chat that **fixed** or **looked at** a 💬 Tell us note adds ONE line under 📥 To apply:\n\n'
    + '`- <note ID from Feedback Log.md> · fixed or seen · <icon> <Chat> chat · <round> <commit> · <short reply for the kid (optional)>`\n\n'
    + 'The app sets the note\'s status + **Fixed by** the next time someone sends a message, opens 💬 Tell us or opens the Admin feedback list, '
    + 'then moves the line to ✅ Applied (or ⚠️ Skipped with the reason). Chats: only seen / fixed, never back from fixed; your reply only fills an empty reply. The Admin page always wins.\n\n'
    + '## 📥 To apply\n\n' + (P.todo.length ? P.todo.join('\n') + '\n' : '') + '\n'
    + '## ⚠️ Skipped (fix the line and move it back up)\n\n' + (P.skipped.length ? P.skipped.join('\n') + '\n' : '') + '\n'
    + '## ✅ Applied (newest first, last ' + FEEDBACK_MARKS_KEEP + ')\n\n' + (P.applied.length ? P.applied.slice(0, FEEDBACK_MARKS_KEEP).join('\n') + '\n' : '');
}
function applyFeedbackMarks_() {
  const res = { applied: [], skipped: [] };
  const file = feedbackMarksFile_();
  if (!file) return res;
  const P = parseFeedbackMarks_(file.getBlob().getDataAsString());
  if (!P.todo.length) return res;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return res;
  try {
    const sh = feedbackSheet_(), rows = feedbackRows_();
    const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
    const skip = (m, why) => res.skipped.push('- ' + now + ' · ' + why + ' · ' + m.line.slice(2));
    P.todo.forEach(m => {
      if (!/^FB\d+$/.test(m.id)) return skip(m, 'no note ID at the start');
      if (!m.status) return skip(m, 'status must be seen or fixed');
      if (!m.by) return skip(m, 'say which chat');
      const r = rows.find(x => x.id === m.id);
      if (!r) return skip(m, 'no note with this ID');
      if (r.status === 'fixed' && m.status === 'seen') return skip(m, 'already fixed — a chat never moves it back');
      const by = cleanText_(m.by + (m.round ? ' · ' + m.round : ''), 80);
      const reply = m.reply && !r.reply ? cleanText_(m.reply, 500) : r.reply;
      sh.getRange(r.row, 11, 1, 4).setNumberFormat('@').setValues([[m.status, reply, now, by]]);
      r.status = m.status; r.reply = reply; r.by = by;
      res.applied.push('- ' + now + ' · ' + m.line.slice(2));
    });
    file.setContent(feedbackMarksText_({ todo: [], skipped: res.skipped.concat(P.skipped), applied: res.applied.slice().reverse().concat(P.applied) }));
  } finally { lock.releaseLock(); }
  if (res.applied.length) writeFeedbackLog_();
  return res;
}
// Run ▶ applyFeedbackMarks from the editor to apply the marks now (it also runs by itself — see above).
function applyFeedbackMarks() {
  const res = applyFeedbackMarks_();
  Logger.log('Feedback Marks: ' + res.applied.length + ' applied, ' + res.skipped.length + ' skipped.');
  return { applied: res.applied.length, skipped: res.skipped.length };
}

// Run this ONCE from the Apps Script editor (Run ▶ rebuildFeedbackLog): it asks Google for Drive permission and writes
// "Feedback Log.md" next to the Games Data Center sheet, so Claude can read the family's feedback from the Drive folder.
// Unlike writeFeedbackLog_ it shows the real error in the log instead of hiding it.
function rebuildFeedbackLog() {
  const rows = feedbackRows_();
  const folder = DriveApp.getFileById(SHEET_ID).getParents().next();
  const it = folder.getFilesByName(FEEDBACK_LOG_NAME), text = feedbackLogText_(rows);
  if (it.hasNext()) it.next().setContent(text); else folder.createFile(FEEDBACK_LOG_NAME, text, MimeType.PLAIN_TEXT);
  Logger.log('Feedback Log.md written to the folder "' + folder.getName() + '" with ' + rows.length + ' messages.');
  return rows.length;
}

/* ============ SHOWROOM: the Furniture craft room — 3 masterpieces on podiums (Room page, key show:<Name>) ============ */
// Settings Showroom_<Name> = {ids: [up to 3 creation ids the player MADE], wall, floor}. Anyone can visit; only the owner (PIN) changes it.
const SHOWROOM_PICKS = 3;
function cleanShowroom_(data, made) {
  data = data || {}; const ids = [], mine = made.map(c => c.id);
  (Array.isArray(data.ids) ? data.ids : []).forEach(id => { id = String(id || ''); if (id && mine.indexOf(id) !== -1 && ids.indexOf(id) === -1 && ids.length < SHOWROOM_PICKS) ids.push(id); });
  const n = (v, max) => { v = Math.floor(Number(v)); return v >= 0 && v < max ? v : 0; };
  return { ids: ids, wall: n(data.wall, 9), floor: n(data.floor, 8) };
}
function getShowroom(owner, viewer) {
  const players = activePlayers_(listProfilesFull());
  if (!players.some(p => p.Name === owner)) throw new Error('No showroom for that player.');
  const st = getSettings_(), made = creationsFor_(owner).filter(c => c.maker === owner);
  let room = cleanShowroom_(jsonSetting_(st, 'Showroom_' + owner, null), made);
  if (!room.ids.length) room.ids = made.slice().sort((a, b) => (b.stars || 0) - (a.stars || 0)).slice(0, SHOWROOM_PICKS).map(c => c.id);   // nothing picked yet: best-voted first
  const pub = c => ({ id: c.id, type: c.type, name: c.name, look: c.look, maker: c.maker, stars: c.stars || 0 });
  return { owner: owner, mine: viewer === owner, room: room, picks: room.ids.map(id => made.find(c => c.id === id)).filter(Boolean).map(pub), made: viewer === owner ? made.map(pub) : [], madeCount: made.length };
}
function saveShowroom(name, data, pin) {
  const players = activePlayers_(listProfilesFull());
  if (!name || !players.some(p => p.Name === name)) throw new Error('Pick a player first.');
  checkPlayerPin_(name, pin);
  const clean = cleanShowroom_(data, creationsFor_(name).filter(c => c.maker === name));
  saveSettings({ ['Showroom_' + name]: JSON.stringify(clean) });
  return clean;
}

/* ================= 📖 WORD MEANINGS (Lettercraft, plan 11p, 2026-11-06) =================
   The page has ~3,000 built-in kid meanings (WordMeanings.html). Any other word is looked up ONCE in a free online
   dictionary (UrlFetchApp → Apps Script asks for permission the first time) and kept in the "Word Meanings" tab.
   A grown-up can fix any meaning in that tab (it wins over the built-in one). Words a player meets go to their
   📖 word journal (Settings Words_<Name>, shown on the Collection page). */
const WORD_TAB_ = 'Word Meanings';
const WORD_HEAD_ = ['Word', 'Meaning (kid words)', 'Example', 'Emoji', 'Source', 'Added'];
function wordMeaningsSheet_() {
  const ss = ss_(); let sh = ss.getSheetByName(WORD_TAB_);
  if (!sh) {
    sh = ss.insertSheet(WORD_TAB_); sh.appendRow(WORD_HEAD_); sh.setFrozenRows(1);
    try { sh.getRange(1, 1, 1, WORD_HEAD_.length).setFontWeight('bold').setBackground('#FFF1C9'); [120, 420, 320, 70, 140, 110].forEach((w, i) => sh.setColumnWidth(i + 1, w)); sh.getRange('B:C').setWrap(true); } catch (e) { }
  }
  return sh;
}
function wordMeaningRows_() {
  const sh = ss_().getSheetByName(WORD_TAB_); if (!sh) return {};
  const out = {}; sh.getDataRange().getValues().slice(1).forEach(r => { const w = String(r[0] || '').toUpperCase().trim(); if (w && r[1]) out[w] = { m: String(r[1]), x: String(r[2] || ''), e: String(r[3] || ''), src: String(r[4] || 'sheet') }; });
  return out;
}
// r31: one dictionary call (dictionaryapi.dev). Returns {m, x} | {} (not found) | {err} (the call itself failed — usually Apps Script
// was never allowed to reach outside web pages: a grown-up runs authorizeWordLookup() once from the editor).
function dictFetch_(w) {
  const ck = 'dict_' + w, cache = CacheService.getScriptCache(), hit = cache.get(ck);
  if (hit === '-') return {};
  try {
    const r = UrlFetchApp.fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w.toLowerCase()), { muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) { if (r.getResponseCode() === 404) cache.put(ck, '-', 21600); return {}; }
    const defs = []; (JSON.parse(r.getContentText()) || []).forEach(e => (e.meanings || []).forEach(mm => (mm.definitions || []).forEach(d => { if (d && d.definition) defs.push(d); })));
    const d = defs.slice().sort((a, b) => String(a.definition).length - String(b.definition).length).find(d => String(d.definition).length >= 12) || defs[0];
    if (!d) return {};
    return { m: String(d.definition).slice(0, 180), x: String((defs.find(q => q.example) || {}).example || '').slice(0, 140) };
  } catch (e) { return { err: String(e && e.message || e).slice(0, 160) }; }
}
// RAZED → RAZE, HOOVES → HOOF … (the dictionary often has only the base word)
function wordBases_(w) {
  const out = [], add = b => { if (b && b.length >= 2 && b !== w && out.indexOf(b) < 0) out.push(b); };
  if (/IES$/.test(w)) add(w.slice(0, -3) + 'Y'); if (/IED$/.test(w)) add(w.slice(0, -3) + 'Y');
  if (/VES$/.test(w)) { add(w.slice(0, -3) + 'F'); add(w.slice(0, -3) + 'FE'); }
  if (/ES$/.test(w)) add(w.slice(0, -2)); if (/S$/.test(w) && !/SS$/.test(w)) add(w.slice(0, -1));
  if (/ED$/.test(w)) { add(w.slice(0, -1)); add(w.slice(0, -2)); if (/([B-DF-HJ-NP-TV-Z])\1ED$/.test(w)) add(w.slice(0, -3)); }
  if (/ING$/.test(w)) { add(w.slice(0, -3)); add(w.slice(0, -3) + 'E'); if (/([B-DF-HJ-NP-TV-Z])\1ING$/.test(w)) add(w.slice(0, -4)); }
  if (/EST$/.test(w)) { add(w.slice(0, -3)); add(w.slice(0, -2)); } else if (/ER$/.test(w)) { add(w.slice(0, -2)); add(w.slice(0, -1)); }
  if (/LY$/.test(w)) add(w.slice(0, -2));
  return out.slice(0, 3);
}
function saveWordRow_(w, m, x, src) {
  const lock = LockService.getScriptLock(); try { lock.waitLock(5000); if (!wordMeaningRows_()[w]) wordMeaningsSheet_().appendRow([w, m, x, '', src, new Date()]); } catch (e) { } finally { try { lock.releaseLock(); } catch (e) { } }
}
function getWordMeaning(word) {
  const w = String(word || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (!w || w.length > 15) return null;
  const rows = wordMeaningRows_(), have = rows[w]; if (have) return Object.assign({ w: w }, have);
  let f = dictFetch_(w), base = '';
  if (f.err) return { w: w, m: '', none: true, err: f.err };
  if (!f.m) for (const b of wordBases_(w)) { const g = rows[b] ? rows[b] : dictFetch_(b); if (g.err) return { w: w, m: '', none: true, err: g.err }; if (g.m) { f = g; base = b; break; } }
  if (!f.m) return { w: w, m: '', none: true };
  const m = (base ? '(' + w + ' comes from ' + base + ') ' : '') + f.m;
  saveWordRow_(w, m, f.x || '', 'dictionaryapi.dev');
  return { w: w, m: m, x: f.x || '', e: '', src: 'dictionaryapi.dev' };
}
/* ================= 📚 WORD POOL (wp-1, 📚 Word Pool chat 2026-11-29) =================
   ONE word + meaning book for every word game: kit WordPool.html + site data WordPool_a … z (built by Test Harness/wordpool/wordpool.py from
   the 🏭 WordMaker core). getWordPool(names, withFix) = the asked files (📲 offline app: their code · online: EVERY pool file's site address,
   so the page loads the next letters straight from the site) + the grown-up fixes (they win over the pool).
   noteWordsToRewrite(words, game) = a kid opened a word that has no kid words yet → the "Words to rewrite" tab (+ Drive "Words to rewrite.md",
   at most every 10 minutes) → the WordMaker owner writes kid meanings → the next build gives every game kid words. A kid meaning typed into that
   tab (column B) wins at once in every game. A Word Meanings row whose Source is NOT dictionaryapi.dev / "dictionary — new word" = a grown-up fix. */
const WORDPOOL_RE_ = /^WordPool_[a-z]\d?$/;
const REWRITE_TAB_ = 'Words to rewrite', REWRITE_LOG_NAME_ = 'Words to rewrite.md';
const REWRITE_HEAD_ = ['Word', 'Kid meaning (write here)', 'Kid example (write here)', 'Meaning now (grown-up words)', 'Times opened', 'Games', 'First seen', 'Last seen'];
const WORD_AUTO_SRC_ = ['dictionaryapi.dev', 'dictionary — new word'];
function getWordPool(names, withFix) {
  const want = (Array.isArray(names) ? names : []).map(String).filter(n => WORDPOOL_RE_.test(n)).slice(0, 40), parts = {};
  let online = false;
  want.forEach(n => { const b = remoteBody_(n); if (b) parts[n] = b; if (b && typeof b === 'object') online = true; });
  if (online) { const M = remoteMap_(); Object.keys(M.n || {}).filter(n => WORDPOOL_RE_.test(n) && !parts[n]).forEach(n => { const p = (M.n[n] || [])[0]; if (p) parts[n] = { src: M.base + p[1], alt: M.cdn + p[1], integrity: p[2] }; }); }
  return { parts: parts, fix: withFix ? wordFixes_() : null };
}
function wordFixes_() {
  const out = {};
  try { const rows = wordMeaningRows_(); Object.keys(rows).forEach(w => { const r = rows[w]; if (r.m && WORD_AUTO_SRC_.indexOf(String(r.src || '').trim()) < 0) out[w] = { m: String(r.m).slice(0, 240), x: String(r.x || '').slice(0, 160), e: String(r.e || '').slice(0, 8), k: true }; }); } catch (e) { }
  try { const sh = ss_().getSheetByName(REWRITE_TAB_); if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues().forEach(r => {
    const w = String(r[0] || '').toUpperCase().trim(); if (w && String(r[1] || '').trim()) out[w] = { m: String(r[1]).trim().slice(0, 240), x: String(r[2] || '').trim().slice(0, 160), e: (out[w] || {}).e || '', k: true }; }); } catch (e) { }
  return out;
}
function rewriteSheet_() {
  const ss = ss_(); let sh = ss.getSheetByName(REWRITE_TAB_);
  if (!sh) {
    sh = ss.insertSheet(REWRITE_TAB_); sh.appendRow(REWRITE_HEAD_); sh.setFrozenRows(1);
    try { sh.getRange(1, 1, 1, REWRITE_HEAD_.length).setFontWeight('bold').setBackground('#FFF1C9'); [120, 320, 280, 320, 90, 160, 100, 100].forEach((w, i) => sh.setColumnWidth(i + 1, w)); sh.getRange('B:D').setWrap(true); sh.getRange('B1:C1').setBackground('#D9F2D0'); sh.getRange('G:H').setNumberFormat('@'); } catch (e) { }
  }
  return sh;
}
function noteWordsToRewrite(words, game) {
  const g = /^[a-z0-9-]{1,24}$/.test(String(game || '')) ? String(game) : '';
  const list = (Array.isArray(words) ? words : []).slice(0, 20).map(o => ({ w: String((o && o.w) || o || '').toUpperCase().replace(/[^A-Z]/g, ''), m: String((o && o.m) || '').slice(0, 200) })).filter(o => o.w && o.w.length <= 20);
  if (!list.length) return { ok: false };
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let added = 0, seen = 0;
  try {
    const sh = rewriteSheet_(), n = sh.getLastRow(), vals = n > 1 ? sh.getRange(2, 1, n - 1, REWRITE_HEAD_.length).getValues() : [], at = {}, today = today_();
    vals.forEach((r, i) => { at[String(r[0] || '').toUpperCase().trim()] = i; });
    const fresh = [];
    list.forEach(o => {
      if (at[o.w] != null) { const r = vals[at[o.w]], gs = String(r[5] || '').split(',').map(s => s.trim()).filter(Boolean); if (g && gs.indexOf(g) < 0 && gs.length < 8) gs.push(g);
        sh.getRange(at[o.w] + 2, 4, 1, 5).setValues([[r[3] || o.m, (Number(r[4]) || 0) + 1, gs.join(', '), String(r[6] || today), today]]); seen++; }
      else if (n - 1 + fresh.length < 3000) { fresh.push([o.w, '', '', o.m, 1, g, today, today]); at[o.w] = -1; added++; }
    });
    if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, REWRITE_HEAD_.length).setValues(fresh);
  } finally { lock.releaseLock(); }
  try { const c = CacheService.getScriptCache(); if (!c.get('wp_rw_md')) { c.put('wp_rw_md', '1', 600); writeRewriteLog_(); } } catch (e) { }
  return { ok: true, added: added, seen: seen };
}
function rewriteLogText_() {
  const sh = ss_().getSheetByName(REWRITE_TAB_), n = sh ? sh.getLastRow() : 0;
  const rows = n > 1 ? sh.getRange(2, 1, n - 1, REWRITE_HEAD_.length).getValues().filter(r => r[0]) : [];
  const todo = rows.filter(r => !String(r[1] || '').trim()).sort((a, b) => (Number(b[4]) || 0) - (Number(a[4]) || 0)), done = rows.length - todo.length;
  const cell = s => String(s == null ? '' : s).replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
  return '# 📝 Words to rewrite — kids opened these words, but the 📚 Word Pool only has grown-up words for them\n\n' +
    '> Written by the app (Code.gs writeRewriteLog_, 📚 wp-1) from the sheet tab "Words to rewrite" — never edit this file. ' + todo.length + ' to write · ' + done + ' already have a kid meaning in the tab (those win in every game at once).\n' +
    '> 🏭 WordMaker owner: add `WORD<TAB>kid meaning<TAB>example` lines to `Test Harness/wordmaker/lists/kid_meanings.tsv`, then re-run `Test Harness/wordpool/wordpool.py` (README there).\n\n' +
    '| Word | Times opened | Games | Meaning now (grown-up words) | Last seen |\n|---|---|---|---|---|\n' +
    todo.slice(0, 400).map(r => '| ' + cell(r[0]) + ' | ' + (Number(r[4]) || 0) + ' | ' + cell(r[5]) + ' | ' + cell(r[3]).slice(0, 140) + ' | ' + cell(r[7]) + ' |').join('\n') + '\n';
}
function writeRewriteLog_() {
  try { const text = rewriteLogText_(), folder = DriveApp.getFileById(SHEET_ID).getParents().next(), it = folder.getFilesByName(REWRITE_LOG_NAME_);
    if (it.hasNext()) it.next().setContent(text); else folder.createFile(REWRITE_LOG_NAME_, text, MimeType.PLAIN_TEXT); return true; }
  catch (e) { Logger.log('Words to rewrite.md not written: ' + e.message); return false; }
}
// Run ONCE from the editor if Drive "Words to rewrite.md" never appears (asks Google for Drive permission, shows the real error).
function rebuildWordsToRewriteLog() { const t = rewriteLogText_(), folder = DriveApp.getFileById(SHEET_ID).getParents().next(), it = folder.getFilesByName(REWRITE_LOG_NAME_);
  if (it.hasNext()) it.next().setContent(t); else folder.createFile(REWRITE_LOG_NAME_, t, MimeType.PLAIN_TEXT); return t.length; }
// r31: a word that is NOT in Lettercraft's built-in list (SNORK, WHOOF…). Real if the Word Meanings tab has it (a grown-up can add rows)
// or the big dictionary knows it (then it is saved in the tab, so next time every device knows it). Rude / grown-up words never pass.
const RUDE_WORDS_ = /(FUCK|SHIT|CUNT|BITCH|DICK|COCK|PUSS|PENIS|VAGIN|BOOB|TITS?$|SEX|PORN|NUDE|NAKED|ARSE|ASSHOL|BASTARD|SLUT|WHORE|NIGG|FAG|RETARD|RAPE|KILL|MURDER|SUICID|DRUG|COCAIN|HEROIN|WEED|BEER|WINE|VODKA|WHISK|DRUNK|GUN|BOMB|DAMN|HELL$|CRAP|PISS|POOP?ER)/;
function checkWord(word) {
  const w = String(word || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (w.length < 2 || w.length > 15) return { ok: false };
  if (RUDE_WORDS_.test(w)) return { ok: false, kid: true };
  const have = wordMeaningRows_()[w]; if (have) return Object.assign({ ok: true, w: w }, have);
  const f = dictFetch_(w);
  if (f.err) return { ok: false, err: f.err };
  if (!f.m) return { ok: false };
  saveWordRow_(w, f.m, f.x || '', 'dictionary — new word');
  return { ok: true, w: w, m: f.m, x: f.x || '', e: '', src: 'dictionary — new word' };
}
// r31: run ONCE from the Apps Script editor (▶ Run → authorizeWordLookup) so the app may ask the online dictionary.
// Without this OK every word outside the ~3,000 built-in meanings shows "ask a grown-up", and new words can't be checked.
function authorizeWordLookup() {
  // (dict-1) Google's tick-box permission screen (2025): if "Connect to an external service" was left unticked, Google never asks
  // again by itself and dictFetch_ just reports the error. requireScopes stops this run and opens the screen for that one box.
  if (typeof ScriptApp !== 'undefined' && typeof ScriptApp.requireScopes === 'function')
    ScriptApp.requireScopes(ScriptApp.AuthMode.FULL, ['https://www.googleapis.com/auth/script.external_request']);
  const f = dictFetch_('HELLO');
  Logger.log(f.err ? '❌ Still blocked: ' + f.err : '✅ The dictionary works: HELLO = ' + f.m);
  return f;
}
/* ================= 🧠 WORDS SEEN (wp-5, 📚 Word Pool chat 2026-12-04, pitch §6 — Aowu "go" 09:00 = every ⭐) =================
   Settings Seen_<Name> = {"v":1,"d":[["2026-12-04","CAT DOG …"],["2026-12-03","…"]]} — one cell per PLAYER (follows them to every device,
   📲 offline replays merge in). Each word once, under the day it was FIRST seen, newest day first; the newest 3 000 words kept (≤ 45 000 chars).
   "Seen" = a word the kid FOUND / solved (every saveWordJournal call — every word game already sends those) or opened on the 📖 card (kit).
   No Seen_ cell yet → it starts from the player's 📖 word journal (Words_<Name>: the words they found, with the day they first met them).
   getWordsSeen(name) = {d, count, week} (week = new words in the last 7 days) · saveWordsSeen(name, words) = a merge, so a ✨ wd-1 resend or an
   offline replay never counts a word twice. Games ask WordPool.fresh(player, words, n) = words the player hasn't met first. */
const SEEN_MAX_ = 3000, SEEN_CHARS_ = 45000;
function seenDays_(st, name) {
  let d = null; try { const o = JSON.parse(st['Seen_' + name] || 'null'); if (o && Array.isArray(o.d)) d = o.d; } catch (e) { d = null; }
  if (d) return d.filter(r => Array.isArray(r) && /^\d{4}-\d\d-\d\d$/.test(String(r[0]))).map(r => [String(r[0]), String(r[1] || '').split(' ').filter(w => /^[A-Z]{1,20}$/.test(w))]);
  const by = {}, had = {}; let j = []; try { j = JSON.parse(st['Words_' + name] || '[]') || []; } catch (e) { j = []; }   // first time: the 📖 journal
  (Array.isArray(j) ? j : []).forEach(r => { const w = String((r && r[0]) || '').toUpperCase(), day = /^\d{4}-\d\d-\d\d$/.test(String(r && r[2])) ? String(r[2]) : '';
    if (!day || !/^[A-Z]{1,20}$/.test(w) || had[w]) return; had[w] = 1; (by[day] = by[day] || []).push(w); });
  return Object.keys(by).sort().reverse().map(k => [k, by[k]]);
}
function seenWeek_(days, today) {
  const t = new Date(today + 'T00:00:00Z').getTime();
  return days.reduce((a, r) => a + ((t - new Date(r[0] + 'T00:00:00Z').getTime()) / 864e5 < 7 ? r[1].length : 0), 0);
}
function seenMerge_(name, words, st) {   // no lock here: saveWordsSeen holds it; saveWordJournal never had one
  const add = [...new Set((Array.isArray(words) ? words : []).slice(0, 300).map(o => String((o && o.w != null ? o.w : o) || '').toUpperCase().replace(/[^A-Z]/g, '')).filter(w => w && w.length <= 20))];
  st = st || getSettings_(); const days = seenDays_(st, name), today = today_(), had = {};
  days.forEach(r => r[1].forEach(w => { had[w] = 1; }));
  const fresh = add.filter(w => !had[w]), stored = st['Seen_' + name] != null;
  if (!fresh.length && stored) return { added: 0, count: Object.keys(had).length, week: seenWeek_(days, today) };
  if (fresh.length) { const g = days.find(r => r[0] === today); if (g) g[1] = fresh.concat(g[1]); else { days.push([today, fresh]); days.sort((a, b) => a[0] < b[0] ? 1 : -1); } }
  let n = 0, chars = 0; const keep = [];
  for (const r of days) { const ws = []; for (const w of r[1]) { if (n >= SEEN_MAX_ || chars + w.length + 1 > SEEN_CHARS_) break; ws.push(w); n++; chars += w.length + 1; } if (ws.length) keep.push([r[0], ws.join(' ')]); if (n >= SEEN_MAX_ || chars >= SEEN_CHARS_) break; }
  saveSetting_('Seen_' + name, JSON.stringify({ v: 1, d: keep }));
  return { added: fresh.length, count: n, week: seenWeek_(keep.map(r => [r[0], r[1].split(' ')]), today) };
}
function getWordsSeen(name) {
  name = String(name || '').slice(0, 40);
  try { checkPlayer_(name); } catch (e) { return { ok: false, d: [], count: 0, week: 0 }; }
  const days = seenDays_(getSettings_(), name), today = today_();
  return { ok: true, d: days.map(r => [r[0], r[1].join(' ')]), count: days.reduce((a, r) => a + r[1].length, 0), week: seenWeek_(days, today), today: today };
}
function saveWordsSeen(name, words) {
  name = String(name || '').slice(0, 40);
  try { checkPlayer_(name); } catch (e) { return { ok: false }; }
  if (!Array.isArray(words) || !words.length) return { ok: false };
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try { return Object.assign({ ok: true }, seenMerge_(name, words)); } finally { lock.releaseLock(); }
}
// words = [{w, m, e}] met in one game → Settings Words_<Name> as [[word, times, firstDate, meaning, emoji], …] (newest first, ≤ 300)
// 🏓 SlaBrall: the player's racket design (optional — the game works without one). Settings Racket_<Name> = {v, c1, c2, grip, pat, stk}.
// 📜 Snakize Snaketale (plan 11y): story progress in Settings 'Snaketale_<Name>' = {diff, st: {'ch-stage': stars}} — best stars kept per stage.
// Chapter k is done when its boss stage (stage 6) is cleared. Feats (max): stages cleared, chapters, bosses, stars → 📜 Tale heroes costume line + Tale Hero title.
function saveSnaketale(name, key, stars, diff) {
  checkPlayer_(name);
  if (!/^[0-5]-[0-6]$/.test(String(key))) throw new Error('Bad stage.');
  stars = Math.max(0, Math.min(3, Math.floor(Number(stars)) || 0));
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const k = 'Snaketale_' + name; let d = {}; try { d = JSON.parse(getSettings_()[k] || '{}') || {}; } catch (e) { d = {}; }
    if (!d.st || typeof d.st !== 'object') d.st = {};
    if (['easy', 'normal', 'hard'].indexOf(diff) >= 0) d.diff = diff;
    const was = Number(d.st[key]) || 0, first = !was && stars > 0;
    if (stars > was) d.st[key] = stars;
    saveSetting_(k, JSON.stringify(d));
    const keys = Object.keys(d.st).filter(x => d.st[x] > 0), chapters = [0, 1, 2, 3, 4, 5].filter(c => d.st[c + '-6'] > 0).length;
    const total = keys.reduce((a, x) => a + (Number(d.st[x]) || 0), 0);
    if (first) addMiles_(name, /-6$/.test(key) ? 3 : 1, 'Snaketale ' + key);
    const feats = stars > 0 ? safeRecordFeats_(name, 'snaketale', { stages: keys.length, chapters: chapters, bosses: chapters, stars: total }) : null;
    return { tale: d, chapters: chapters, first: first, newChapter: first && /-6$/.test(key), feats: feats };
  } finally { lock.releaseLock(); }
}
// 🔤 GeoRead 🗺️ Letter Journey (gr-3): Settings GeoJourney_<Name> = {done: chapters finished (0–6), st: {ch: best stars}}.
// The first time a chapter is finished: adventure miles (chapter 6 = 5, others 2). Feats: chapters (max) + what was read on the way.
// 🎨 extra letter looks owned = max(item line 'letterskin' steps, Alphabet Road chapters done) — both games unlock them
function letterSkinsOwned_(players) {
  const all = activePlayers_(listProfilesFull()), st = getSettings_(), out = {};
  players.forEach(p => { let n = 0; try { n = itemsFor_(p.Name, all).owned.letterskin || 0; } catch (e) { n = 0; } let j = 0; try { j = Number((JSON.parse(st['GeoJourney_' + p.Name] || '{}') || {}).done) || 0; } catch (e) { j = 0; } out[p.Name] = Math.max(n, j); });
  return out;
}
// 🎁 GeoRead daily treasure counters (today): words read / built + stories / journey chapters
function grDaily_(name, stats) {
  try { const d = dailyRoom_(getSettings_(), name, today_()); d.grWords = (d.grWords || 0) + (Number(stats.blends) || 0) + (Number(stats.built) || 0); d.grStory = (d.grStory || 0) + (Number(stats.stories) || 0) + (Number(stats.chapters) ? 1 : 0); saveSetting_('Daily_' + name, JSON.stringify(d)); } catch (e) { console.error('georead daily: ' + e.message); }
}
function saveGeoJourney(name, ch, stars, stats) {
  checkPlayer_(name);
  ch = Math.floor(Number(ch)); if (!(ch >= 0 && ch <= 5)) throw new Error('Bad chapter.');
  stars = Math.max(1, Math.min(3, Math.floor(Number(stars)) || 1));
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let d = {}, first = false;
  try {
    const k = 'GeoJourney_' + name; try { d = JSON.parse(getSettings_()[k] || '{}') || {}; } catch (e) { d = {}; }
    if (!d.st || typeof d.st !== 'object') d.st = {}; d.done = Math.max(0, Math.min(6, Math.floor(Number(d.done)) || 0));
    if (ch > d.done) throw new Error('Finish the chapter before first.');
    first = ch === d.done; if (first) d.done = ch + 1;
    d.st[ch] = Math.max(Number(d.st[ch]) || 0, stars);
    saveSetting_(k, JSON.stringify(d));
  } finally { lock.releaseLock(); }
  const miles = first ? (ch === 5 ? 5 : 2) : 0; if (miles) addMiles_(name, miles, 'GeoRead Alphabet Road chapter ' + (ch + 1));
  const x = {}, s0 = stats || {}; ['blends', 'built', 'found', 'magic', 'perfects', 'stories', 'said'].forEach(f => { const v = Math.floor(Number(s0[f]) || 0); if (v > 0) x[f] = Math.min(200, v); });
  x.sounds = Math.min(60, Math.floor(Number(s0.sounds) || 0)); x.chapters = d.done; x.games = 1;
  grDaily_(name, x);   // journey counts for the daily treasures too
  return { journey: d, first: first, miles: miles, feats: safeRecordFeats_(name, 'georead', x) };
}
function saveRacket(name, d) {
  if (!name || !d) return { ok: false };
  const hex = c => (typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c)) ? c : '';
  const clean = { v: Math.max(0, Math.min(17, Math.floor(Number(d.v)) || 0)), c1: hex(d.c1), c2: hex(d.c2), grip: hex(d.grip), pat: Math.max(0, Math.min(9, Math.floor(Number(d.pat)) || 0)), stk: String(d.stk || '').slice(0, 4) };   // 🏏 bs-1: 18 shapes · 10 patterns
  saveSetting_('Racket_' + name, JSON.stringify(clean));
  return { ok: true, design: clean };
}
// 🏏 bs-1 Batstickskin: the same design, any game (SlaBrall racket · Brawl melee pickups · the Room Wardrobe designer)
function saveBatstick(name, d) { return saveRacket(name, d); }
function saveWordJournal(name, words, game) {   // 📚 wp-1: + game (or each word's g) → 6th field = which games
  if (!name || !Array.isArray(words) || !words.length) return { ok: false };
  const key = 'Words_' + name; let list = []; try { list = JSON.parse(getSettings_()[key] || '[]') || []; } catch (e) { list = []; }
  const today = today_(), seen = {}; list.forEach((r, i) => { seen[r[0]] = i; });
  words.slice(0, 40).forEach(o => { const w = String(o.w || '').toUpperCase().replace(/[^A-Z]/g, ''); if (!w) return;
    const g = String(o.g || game || '').replace(/[^a-z0-9-]/g, '').slice(0, 24);   // 📚 wp-1
    if (seen[w] != null) { const r = list[seen[w]]; r[1] = (Number(r[1]) || 1) + 1; if (o.m && !r[3]) r[3] = String(o.m).slice(0, 90); if (o.e && !r[4]) r[4] = String(o.e).slice(0, 8);
      if (g) { const gs = String(r[5] || '').split(',').filter(Boolean); if (gs.indexOf(g) < 0 && gs.length < 6) gs.push(g); r[5] = gs.join(','); } }
    else { list.unshift([w, 1, today, String(o.m || '').slice(0, 90), String(o.e || '').slice(0, 8), g]); seen[w] = -1; } });
  saveSetting_(key, JSON.stringify(list.slice(0, 300)));
  let saw = null; try { saw = seenMerge_(name, words.slice(0, 40).map(o => o && o.w)); } catch (e) { console.error('words seen: ' + e.message); }   // 🧠 wp-5: found words = seen
  return { ok: true, count: Math.min(300, list.length), seen: saw };
}

// 🖼️ ImaWord (iw-r2): solved puzzle ids follow the PLAYER (not the device) — Settings ImaWord_<Name> = {done: ['pp-0001', …]} (newest 3 000 kept),
// so new 🏭 WordMaker batches feel new on every device. Each solved word also goes into the shared 📖 word journal (Words_<Name>, the
// Collection cards) with its kid meaning + picture. ids = new solved ids (≤ 400 a call) · words = [{w, m, e}] (≤ 40).
function iwDoneOf_(st, name) { let d = {}; try { d = JSON.parse(st['ImaWord_' + name] || '{}') || {}; } catch (e) { d = {}; } return Array.isArray(d.done) ? d.done.map(String).filter(x => /^(pp|fp|sa|sx|tp)-\d{4}$/.test(x)) : []; }
function saveImaWord(name, ids, words) {
  checkPlayer_(name);
  const add = (Array.isArray(ids) ? ids : []).slice(0, 400).map(String).filter(x => /^(pp|fp|sa|sx|tp)-\d{4}$/.test(x));
  let n = 0;
  if (add.length) {
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try { const have = iwDoneOf_(getSettings_(), name), set = {}; have.concat(add).forEach(x => { delete set[x]; set[x] = 1; });
      const done = Object.keys(set).slice(-3000); n = done.length; saveSetting_('ImaWord_' + name, JSON.stringify({ done: done })); } finally { lock.releaseLock(); }
  }
  let j = { ok: false, count: 0 };
  if (Array.isArray(words) && words.length) { try { j = saveWordJournal(name, words.slice(0, 40)); } catch (e) { console.error('imaword journal: ' + e.message); } }
  return { ok: true, done: n, journal: j.count || 0 };
}

// 🌟 ImaWord Daily (iw-r3): ONE word a day for the whole family (the page makes it from the date — ImaWordEngine.dailyPuzzle), ONE try per player per
// day counts: Settings ImaDaily = {date, who: {name: {secs, hints, id}}} (only today's day is kept). The first try sets Daily_<Name>.iwDaily (🎁 goal).
function imaDaily_(st) { const d = jsonSetting_(st || getSettings_(), 'ImaDaily', {}) || {}, today = today_(); return d.date === today && d.who ? d : { date: today, who: {} }; }
function saveImaDaily(name, rec) {
  checkPlayer_(name);
  const r = rec || {}, today = today_();
  if (r.date && r.date !== today) return { late: true, already: false, daily: imaDaily_() };   // a page left open past midnight
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let first = false;
  try {
    const d = imaDaily_(getSettings_());
    if (!d.who[name]) { first = true; d.who[name] = { secs: Math.max(1, Math.min(3600, Math.round(Number(r.secs) || 0))), hints: Math.max(0, Math.min(20, Math.round(Number(r.hints) || 0))), id: /^pp-\d{4}$/.test(String(r.id)) ? String(r.id) : '' };
      saveSetting_('ImaDaily', JSON.stringify(d)); }
  } finally { lock.releaseLock(); }
  const out = { already: !first, daily: imaDaily_() };
  if (first) {
    try { const dd = dailyRoom_(getSettings_(), name, today); dd.iwDaily = 1; saveSetting_('Daily_' + name, JSON.stringify(dd)); } catch (e) { console.error('imaword daily: ' + e.message); }
    out.feats = safeRecordFeats_(name, 'imaword', { words: 1, daily: 1 });
  }
  return out;
}
// 👥 ImaWord 1 v 1 on one device (iw-r12): ONE call saves BOTH players' game rows (Scores — logged, never a level clear: a duel does not open
// levels) + their feats (words · games · 👥 duels · 🏆 duelWins). The solved ids + word journal go through saveImaWord per player, as solo.
function saveImaDuel(p) {
  const o = p || {}, rows = Array.isArray(o.rows) ? o.rows.slice(0, 2) : [], g = levelGame_('imaword');
  if (rows.length !== 2 || rows[0].name === rows[1].name) throw new Error('A duel needs 2 different players.');
  rows.forEach(r => checkPlayer_(r.name));
  const way = o.way === 'race' ? 'race' : 'turns', theme = String(o.theme || '👥 1 v 1').replace(/[<>`$\\{}]/g, '').slice(0, 60), secs = Math.max(1, Math.min(7200, Math.round(Number(o.timeSec) || 1)));
  return { ok: true, way: way, rows: rows.map(r => { const lv = Math.max(0, Math.min(g.badges.length - 1, Math.round(Number(r.level) || 0))), n = x => Math.max(0, Math.min(1e6, Math.round(Number(x) || 0)));
    const res = saveLevelResult('imaword', r.name, lv, { cleared: false, timeSec: secs, score: n(r.score), stars: Math.max(0, Math.min(3, n(r.stars))), theme: theme,
      stats: { words: Math.min(40, n(r.words)), games: 1, duels: 1, duelWins: r.won ? 1 : 0 } });
    return { name: r.name, feats: res.feats || null }; }) };
}
// ✏️ ImaWord Inventor Lab (iw-r3): the family's inventions (2 pictures clapped into a new thing + a name + what it does), newest 60 kept in
// Settings ImaLab. ⭐ one vote per player: voting again MOVES it (the same one again = take it back); nobody votes for their own.
function imaLabList_(st) { const L = jsonSetting_(st || getSettings_(), 'ImaLab', []); return Array.isArray(L) ? L : []; }
function imaLabClean_(inv) {
  const az = (x, n) => String(x || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, n), i = inv || {};
  const w = az(i.word, 14), what = String(i.what || '').replace(/[^A-Za-z0-9 ,.!?'-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40), a = String(i.a || '').slice(0, 8), b = String(i.b || '').slice(0, 8);
  if (w.length < 3 || !a || !b || /[<>`$\\{}]/.test(a + b)) throw new Error('An invention needs 2 pictures and a name with 3+ letters.');
  return { word: w, what: what, a: a, b: b, aw: az(i.aw, 12), bw: az(i.bw, 12) };
}
function saveImaLab(name, inv) {
  checkPlayer_(name); const c = imaLabClean_(inv);
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let wall;
  try { wall = imaLabList_(getSettings_()); const t = Date.now();
    wall.unshift(Object.assign({ id: 'iv-' + t.toString(36) + Math.floor(Math.random() * 1296).toString(36), by: name, t: t, votes: [] }, c)); wall = wall.slice(0, 60);
    saveSetting_('ImaLab', JSON.stringify(wall)); } finally { lock.releaseLock(); }
  return { ok: true, wall: wall, feats: safeRecordFeats_(name, 'imaword', { inventions: 1 }) };
}
function voteImaLab(name, id) {
  checkPlayer_(name);
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let wall;
  try { wall = imaLabList_(getSettings_()); const x = wall.find(v => v.id === id);
    if (!x) throw new Error('That invention is gone.');
    if (x.by === name) throw new Error('You can\'t vote for your own invention.');
    const had = (x.votes || []).indexOf(name) >= 0;
    wall.forEach(v => { v.votes = (v.votes || []).filter(n => n !== name); });
    if (!had) x.votes.push(name);
    saveSetting_('ImaLab', JSON.stringify(wall)); } finally { lock.releaseLock(); }
  return { ok: true, wall: wall };
}

// 🔐 Crackaword (cw-r1): the player's own things follow the PLAYER (not the device) — Settings Crackaword_<Name> = {skin, done, won}:
// skin = the 🔤 tile look ('wordle' = Crackaword's colour tiles, else a LetterSkins key) · done = every secret word met (newest 1 500 kept,
// so new 🏭 WordMaker batches feel new on every device) · won = the ones cracked (newest 1 500). The 📖 journal = the page's WordPool.journal (📚 wp-1).
function cwList_(a, n) { return (Array.isArray(a) ? a : []).map(x => String(x).toUpperCase()).filter(x => /^[A-Z]{3,7}$/.test(x)).slice(-n); }
// 🔐 cw-r3c 🌟 Daily streak: Settings Crackaword_<Name> also keeps dLast (last Daily Vault cracked, yyyy-MM-dd) + dRun (days in a row).
// Called from recordFeats_ (inside saveLevelResult's lock) when the page sends stats.daily = 1; same day again = no change, a gap = 1.
function cwDayBefore_(day) { const d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); }
function cwDaily_(name, stats) {
  try {
    let row = {}; try { row = JSON.parse(getSettings_()['Crackaword_' + name] || '{}') || {}; } catch (e) { row = {}; }
    const day = today_();
    if (row.dLast !== day) { row.dRun = row.dLast && row.dLast === cwDayBefore_(day) ? (Number(row.dRun) || 0) + 1 : 1; row.dLast = day; saveSetting_('Crackaword_' + name, JSON.stringify(row)); }
    stats.dailyStreak = Number(row.dRun) || 1;
  } catch (e) {}
  return stats;
}

// 🛸 gd-r3a Gridrone 🗺️ Treasure Trail + 🔗 Chain Hunt — the saved hunt (Settings GridroneHunt_<Name>) + 🔒 game seals read from the Scores tab ONLY
// (a seal opens on the first win — stars ≥ 1 — at level ≥ min in that game since the seal was shown; no other game changes, pitch gd-r3p §5).
const GRIDRONE_SEAL_GAMES_ = ['nogshot', 'sortopus', 'typonster', 'paintpult'];
const GRIDRONE_SEAL_LINE_ = { sig: '📡' };   // 📇 gd-r7c a seal on one line of a game: 👾 Typonster's 📡 Signal Line wins (their Scores theme starts with 📡)
function gridroneTrailData(name, asks) {
  name = String(name || '').slice(0, 40);
  try { checkPlayer_(name); } catch (e) { return { ok: false }; }
  let hunt = null; try { hunt = JSON.parse(getSettings_()['GridroneHunt_' + name] || 'null'); } catch (e) {}
  const best = {}, names = {}, rows = scoreRows_(), tz = Session.getScriptTimeZone();
  GRIDRONE_SEAL_GAMES_.forEach(g => { best[g] = -1; names[g] = {}; });
  const bestLine = { typonster: -1 };   // 📇 gd-r7c best 📡 Signal Line level (the seal asks one level below it)
  rows.forEach(r => { if (r.name !== name || !(r.game in best)) return; if (r.levelName) names[r.game][r.level] = r.levelName; if (r.stars >= 1 && r.level > best[r.game]) best[r.game] = r.level; if (r.game === 'typonster' && r.stars >= 1 && String(r.theme).indexOf('📡') === 0 && r.level > bestLine.typonster) bestLine.typonster = r.level; });
  const seals = (Array.isArray(asks) ? asks : []).slice(0, 6).map(a => {
    const g = String((a || {}).game || ''); if (!(g in best)) return { game: g, won: null };
    const since = Utilities.formatDate(new Date(Number(a.since) || 0), tz, 'yyyy-MM-dd HH:mm'), min = Math.max(0, Math.floor(Number(a.min) || 0));
    const pre = GRIDRONE_SEAL_LINE_[String((a || {}).line || '')] || '';   // gd-r7c
    const w = rows.find(r => r.name === name && r.game === g && r.stars >= 1 && r.level >= min && r.date >= since && (!pre || String(r.theme).indexOf(pre) === 0));
    return { game: g, won: w ? { level: w.level, levelName: w.levelName, date: w.date, stars: w.stars } : null };
  });
  return { ok: true, hunt, best, bestLine, names, seals };
}
function gridroneSaveHunt(name, json) {
  name = String(name || '').slice(0, 40);
  try { checkPlayer_(name); } catch (e) { return { ok: false }; }
  let p = null; try { p = typeof json === 'string' ? JSON.parse(String(json).slice(0, 4000)) : json; } catch (e) { return { ok: false }; }
  if (!p || typeof p !== 'object') return { ok: false };
  const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(v) || 0)));
  const ints = (a, hi) => (Array.isArray(a) ? a : []).slice(0, 8).map(v => num(v, 0, hi));
  const hunt = h => { if (!h || typeof h !== 'object') return null; const out = { v: 1, mode: h.mode === 'chain' ? 'chain' : 'trail', lvl: num(h.lvl, 0, 4), world: String(h.world || 'play').replace(/[^a-z]/g, '').slice(0, 12) || 'play',
      seed: num(h.seed, 0, 1e7), n: num(h.n, 1, 8), i: num(h.i, 0, 8), wait: Number(h.wait) >= 0 ? num(h.wait, 0, 8) : -1, opened: ints(h.opened, 8), swapped: ints(h.swapped, 8), swaps: num(h.swaps, 0, 1),
      wrong: num(h.wrong, 0, 999), t0: num(h.t0, 0, 9e15), snatch: Number(h.snatch) >= 0 ? num(h.snatch, 0, 8) : -1, snatchDone: !!h.snatchDone, dots: typeof h.dots === 'number' && h.dots >= 0 ? num(h.dots, 0, 8) : -1, sealed: {}, min: {} };   // 📇 gd-r7c dots = the first note in Morse
    if (h.route && /^[a-z]{2,8}:[1-8](,[a-z]{2,8}:[1-8]){1,2}$/.test(h.route)) out.route = String(h.route);   // 🛫 gd-r9c the hunt's chart pages
    Object.keys(h.sealed || {}).slice(0, 4).forEach(k => { out.sealed[num(k, 0, 8)] = num(h.sealed[k], 0, 9e15); });
    Object.keys(h.min || {}).slice(0, 4).forEach(k => { out.min[num(k, 0, 8)] = num(h.min[k], 0, 5); }); return out; };
  // 🧭 gd-r3b1: the Expedition's logbook (GridronePlaces) — which pages are VISITED, so ▶ Continue works on any device
  const exp = e => (!e || typeof e !== 'object') ? null : { v: 1, lvl: num(e.lvl, 0, 4), world: String(e.world || 'play').replace(/[^a-z]/g, '').slice(0, 12) || 'play', seed: num(e.seed, 0, 1e7),
      n: num(e.n, 1, 8), i: num(e.i, 0, 8), wrong: num(e.wrong, 0, 999), ord: num(e.ord, 0, 999), bonks: num(e.bonks, 0, 999), t0: num(e.t0, 0, 9e15) };
  // ⛵ gd-r9e: the Round-the-World voyage (GridroneVoyage): which port + step, so it goes on another day or device · voyN = voyages finished
  const voy = v => (!v || typeof v !== 'object') ? null : { v: 1, lvl: num(v.lvl, 0, 4), seed: num(v.seed, 0, 1e7), leg: num(v.leg, -1, 6), part: num(v.part, 0, 2), wrong: num(v.wrong, 0, 999), t0: num(v.t0, 0, 9e15) };
  const rec = { trail: hunt(p.trail), chain: hunt(p.chain), done: num(p.done, 0, 9999), paint: String(p.paint || '').replace(/[^a-z]/g, '').slice(0, 10), exp: exp(p.exp), voy: voy(p.voy), voyN: num(p.voyN, 0, 9999), mkey: p.mkey ? 1 : 0, at: num(p.at, 0, 9e15) };   // 📇 gd-r7c mkey = Mira's key card earned
  const key = 'GridroneHunt_' + name; let old = null; try { old = JSON.parse(getSettings_()[key] || 'null'); } catch (e) {}
  if (old && Number(old.at) > rec.at) return { ok: true, kept: 'newer' };
  saveSetting_(key, JSON.stringify(rec));
  return { ok: true };
}

// 💌 gd-r4c Gridrone Family Post — Mira's bottle desk (pitch gd-r4p §4, ⭐ pick 6 = lines + stickers only, NO free text): Settings GridronePost = the family's
// bottles (newest 30; a bottle drops 14 days after it was found). A bottle = {id, from, to ('*' = everyone | a player), world, lat, lon, lvl (the hider's radio grid),
// tier ('sq' 🌱 show the square | 'xy' ⭐ coordinates | 'riddle' 🔥 a sum clue from the lighthouse), line + stk (whitelisted ids, the words live on the page), t, found {name: t}}.
// gridronePost(name, bottle) hides one · gridroneMail(name, foundId?) = my 📬 rack (+ marks one found) + the Dashboard lines (🎴 Gameroom reads `dash`).
const GRIDRONE_POST_LINES_ = ['star', 'play', 'snack', 'found', 'moon', 'proud', 'hug', 'brave', 'morning', 'night', 'thanks', 'race'];
const GRIDRONE_POST_STK_ = ['elephant', 'star', 'turtle', 'flower', 'rocket', 'banana', 'heart', 'shell', 'rainbow', 'cake', 'fish', 'crown'];
const GRIDRONE_POST_WORLDS_ = ['play', 'real', 'avateer'], GRIDRONE_POST_KEEP_ = 14 * 864e5, GRIDRONE_POST_MAX_ = 30;
function gridronePostList_(st) { const L = jsonSetting_(st || getSettings_(), 'GridronePost', []); return Array.isArray(L) ? L.filter(b => b && typeof b === 'object' && b.id) : []; }
function gridronePostTidy_(list, now) { return list.filter(b => { const f = b.found || {}, ts = Object.keys(f).map(k => Number(f[k]) || 0); if (!ts.length) return true;
  const done = b.to === '*' ? ts.length >= 1 : !!f[b.to]; return !done || now - Math.max.apply(null, ts) < GRIDRONE_POST_KEEP_; }).slice(0, GRIDRONE_POST_MAX_); }
function gridronePostClean_(name, b) {
  const o = b || {}, num = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || 0)), r2 = v => Math.round(v * 100) / 100;
  const to = o.to === '*' ? '*' : String(o.to || '').slice(0, 40);
  if (to !== '*') { checkPlayer_(to); if (to === name) throw new Error('Hide your bottle for someone else (or 👨‍👩‍👧 everyone).'); }
  if (GRIDRONE_POST_WORLDS_.indexOf(o.world) < 0) throw new Error('That chart is not on Mira\'s desk.');
  if (GRIDRONE_POST_LINES_.indexOf(o.line) < 0 || GRIDRONE_POST_STK_.indexOf(o.stk) < 0) throw new Error('Pick a note line and a sticker.');
  return { to: to, world: o.world, lat: r2(num(o.lat, -85, 85)), lon: r2(num(o.lon, -180, 180)), lvl: Math.round(num(o.lvl, 0, 4)), tier: ['sq', 'xy', 'riddle'].indexOf(o.tier) >= 0 ? o.tier : 'xy', line: o.line, stk: o.stk };
}
function gridroneMail_(name, list) {
  const mine = b => b.to === name || (b.to === '*' && b.from !== name), fmt = t => Utilities.formatDate(new Date(Number(t) || 0), Session.getScriptTimeZone(), 'HH:mm');
  const inbox = list.filter(b => mine(b) && !(b.found || {})[name]), sent = list.filter(b => b.from === name), fam = {};
  list.forEach(b => { const f = b.found || {}; if (b.to === '*') return; const x = fam[b.to] || (fam[b.to] = { waiting: 0, found: 0 }); if (f[b.to]) x.found++; else x.waiting++; });
  const dash = inbox.slice(0, 3).map(b => '🍾 ' + b.from + ' hid a bottle for ' + (b.to === '*' ? 'everyone' : 'you') + ' on Mira\'s chart')
    .concat(sent.filter(b => Object.keys(b.found || {}).length).slice(0, 3).map(b => { const f = b.found, w = Object.keys(f).sort((x, y) => f[y] - f[x])[0]; return '✅ Your bottle was found by ' + w + ' · ' + fmt(f[w]); }));
  return { ok: true, inbox: inbox, sent: sent, fam: fam, dash: dash, lines: GRIDRONE_POST_LINES_, stickers: GRIDRONE_POST_STK_ };
}
function gridronePost(name, bottle) {
  name = String(name || '').slice(0, 40); checkPlayer_(name); const c = gridronePostClean_(name, bottle);
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let list, b;
  try { const now = Date.now(); list = gridronePostTidy_(gridronePostList_(getSettings_()), now);
    if (list.filter(x => x.from === name && !Object.keys(x.found || {}).length).length >= 10) throw new Error('You have 10 bottles still at sea — wait until some are found.');
    b = Object.assign({ id: 'gb-' + now.toString(36) + Math.floor(Math.random() * 1296).toString(36), from: name, t: now, found: {} }, c);
    list.unshift(b); list = list.slice(0, GRIDRONE_POST_MAX_); saveSetting_('GridronePost', JSON.stringify(list)); } finally { lock.releaseLock(); }
  return Object.assign(gridroneMail_(name, list), { bottle: b });
}
function gridroneMail(name, foundId) {
  name = String(name || '').slice(0, 40);
  try { checkPlayer_(name); } catch (e) { return { ok: false }; }
  if (!foundId) return gridroneMail_(name, gridronePostTidy_(gridronePostList_(getSettings_()), Date.now()));
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let list, hit = null;
  try { const now = Date.now(); list = gridronePostTidy_(gridronePostList_(getSettings_()), now); hit = list.find(b => b.id === String(foundId));
    if (hit && (hit.to === name || (hit.to === '*' && hit.from !== name)) && !(hit.found || {})[name]) { hit.found = hit.found || {}; hit.found[name] = now; saveSetting_('GridronePost', JSON.stringify(list)); } else hit = null;
  } finally { lock.releaseLock(); }
  return Object.assign(gridroneMail_(name, list), { marked: !!hit });
}
// 📡 gd-r4d Gridrone Daily signal: ONE signal a day for the whole family (the SERVER's day; the page's GridroneDaily.dailyClue(today) picks the sheet + spot + 📮 stamp).
// The page saves a "📡 Daily signal <day> · <tier>" Scores row (cleared: false — never unlocks a level, never names the place) on its first find of the day.
// gridroneDaily_(players) → {today, n, sheet, fam [{name, t 'HH:mm', tier}] (today, first find each), runs {name: days in a row ending today or yesterday}, days {name: [found days, newest 60]}}
// gridroneDaily(name) = that + dash (the 🏠 Dashboard line for 🎴 Gameroom: Landing can also include('GridroneDaily') and GridroneDaily.mount(host, {day: today, me, fam, runs, days}) for the real telegram card).
const GRIDRONE_DAILY_THEME_ = '📡 Daily signal';
function gridroneDayNum_(day) { const m = String(day || '').match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(2026, 0, 1)) / 864e5) : 0; }
function gridroneDaily_(players) {
  const day = today_(), n = gridroneDayNum_(day), out = { today: day, n: n, sheet: ['real', 'play', 'avateer'][((n % 3) + 3) % 3], fam: [], runs: {}, days: {} }, fam = {}, days = {};
  try {
    scoreRows_().forEach(r => {
      if (r.game !== 'gridrone' || String(r.theme).indexOf(GRIDRONE_DAILY_THEME_) !== 0 || !(r.stars > 0)) return;
      const m = String(r.theme).match(/(\d{4}-\d{2}-\d{2})(?:\s*·\s*(sq|xy|riddle|skull))?/); if (!m) return;
      (days[r.name] = days[r.name] || {})[m[1]] = 1;
      if (m[1] === day && !fam[r.name]) fam[r.name] = { name: r.name, t: String(r.date).slice(11, 16), tier: m[2] || 'xy' };
    });
    out.fam = Object.keys(fam).map(k => fam[k]).sort((a, b) => a.t < b.t ? -1 : a.t > b.t ? 1 : 0);
    (players || []).forEach(p => {
      const ds = days[p.Name] || {}; let d = ds[day] ? day : cwDayBefore_(day), run = 0;
      while (ds[d] && run < 400) { run++; d = cwDayBefore_(d); }
      if (run) out.runs[p.Name] = run;
      const list = Object.keys(ds).sort().slice(-60); if (list.length) out.days[p.Name] = list;
    });
  } catch (e) { console.error('gridroneDaily_: ' + e.message); }
  return out;
}
function gridroneDaily(name) {
  name = String(name || '').slice(0, 40); const players = activePlayers_(listProfilesFull()), d = gridroneDaily_(players);
  const map = { real: '🌍 Real World', play: '🎮 Playground', avateer: '🧳 Avateer World' }[d.sheet], me = d.fam.find(f => f.name === name);
  const who = d.fam.map(f => '✅ ' + f.name + ' ' + f.t).concat(players.filter(p => !d.fam.some(f => f.name === p.Name)).map(p => '⏳ ' + p.Name)).slice(0, 6).join(' · ');
  const dash = ['📡 Pip caught a signal on the ' + map + ' map — ' + (me ? 'you found it at ' + me.t + '!' : 'fly there before the others!'), who];
  return Object.assign({ ok: true, dash: dash, mine: me || null, run: d.runs[name] || 0 }, d);
}

// 🌡️ cc-r5 Closecret 🌟 Daily Secret (+ ⚡ Fewest Guesses best): the page saves "🌟 Daily Secret · <words used | 🏳️>" Scores rows (theme), never the word.
// today = the server's day (picks the secret on every phone) · fam = today's first row per player {name, n, found} · runs = found days in a row
// (ending today, else yesterday) · bests = feat closecret/speed (min). The page sends stats.dailyStreak = run + 1 on its first find of the day.
// 🌟 db-r1d2 Dashboree Today's Party: the SERVER's day (one party for the whole family) · each player's best score today per level
function dashDaily_() {
  const day = today_(), out = { today: day, fam: [] }, best = {};
  try {
    scoreRows_().forEach(r => {
      if (r.game !== 'dashboree') return;
      const d = String(r.theme).match(/^🌟 Today's Party (\d{4}-\d{2}-\d{2})/); if (!d || d[1] !== day) return;
      const k = r.name + '|' + r.level, sc = Number(r.score) || 0;
      if (!best[k] || sc > best[k].score) best[k] = { name: r.name, lvl: Number(r.level) || 0, score: sc };
    });
    out.fam = Object.keys(best).map(k => best[k]).sort((a, b) => b.score - a.score).slice(0, 12);
  } catch (e) { console.error('dashDaily_: ' + e.message); }
  return out;
}
// 🧺 dg-3c Digitinct Picnic Spots: 🌟 today's picnic (the SERVER's day = one lawn for the family) · who did it today + time · each player's day run
function spotsData_(players) {
  const day = today_(), out = { today: day, fam: [], runs: {} }, fam = {}, days = {};
  try {
    scoreRows_().forEach(r => {
      if (r.game !== 'picnic-spots' || String(r.theme).indexOf('🌟 Daily Picnic') !== 0 || !(r.stars > 0)) return;
      const d = String(r.theme).match(/(\d{4}-\d{2}-\d{2})/); if (!d) return;
      (days[r.name] = days[r.name] || {})[d[1]] = 1;
      if (d[1] === day && (!fam[r.name] || r.timeSec < fam[r.name].t)) fam[r.name] = { name: r.name, t: Number(r.timeSec) || 0, stars: r.stars };
    });
    out.fam = Object.keys(fam).map(k => fam[k]).sort((a, b) => a.t - b.t);
    (players || []).forEach(p => {
      const ds = days[p.Name] || {}; let d = ds[day] ? day : cwDayBefore_(day), run = 0;
      while (ds[d] && run < 400) { run++; d = cwDayBefore_(d); }
      if (run) out.runs[p.Name] = run;
    });
  } catch (e) { console.error('spotsData_: ' + e.message); }
  return out;
}
function ccData_(players) {
  const day = today_(), out = { today: day, fam: [], runs: {}, bests: {} }, fam = {}, days = {};
  try {
    scoreRows_().forEach(r => {
      if (r.game !== 'closecret' || String(r.theme).indexOf('🌟 Daily Secret') !== 0) return;
      const d = String(r.date).slice(0, 10), found = r.stars > 0;
      if (found) (days[r.name] = days[r.name] || {})[d] = 1;
      if (d === day && !fam[r.name]) { const m = String(r.theme).match(/·\s*(\d+)/); fam[r.name] = { name: r.name, n: m ? Number(m[1]) : 0, found: found }; }
    });
    out.fam = Object.keys(fam).map(k => fam[k]);
    (players || []).forEach(p => {
      const ds = days[p.Name] || {}; let d = ds[day] ? day : cwDayBefore_(day), run = 0;
      while (ds[d] && run < 400) { run++; d = cwDayBefore_(d); }
      if (run) out.runs[p.Name] = run;
      try { const b = featVal_(featsFor_(p.Name), 'closecret', 'speed'); if (b > 0) out.bests[p.Name] = b; } catch (e) {}
    });
  } catch (e) { console.error('ccData_: ' + e.message); }
  return out;
}
function saveCrackaword(name, d) {
  checkPlayer_(name); d = d || {};
  const lock = LockService.getScriptLock(); lock.waitLock(10000); let row = {};
  try {
    try { row = JSON.parse(getSettings_()['Crackaword_' + name] || '{}') || {}; } catch (e) { row = {}; }
    if (typeof d.skin === 'string' && /^[a-z0-9_]{2,40}$/.test(d.skin)) row.skin = d.skin;
    ['done', 'won'].forEach(k => { const add = cwList_(d[k], 400); if (!add.length) return; const set = {}; cwList_(row[k], 1500).concat(add).forEach(w => { delete set[w]; set[w] = 1; }); row[k] = Object.keys(set).slice(-1500); });
    saveSetting_('Crackaword_' + name, JSON.stringify(row));
  } finally { lock.releaseLock(); }
  return { ok: true, skin: row.skin || '', done: (row.done || []).length, won: (row.won || []).length };
}

// 📖 SpiritBestiary (pd-3b, PyraDive plan §8): ONE Settings row per player — "Bestiary_<Name>" = {<creature key>: [times called, first day, game]}.
// Any game can add creatures (SpiritBestiary.add → saveBestiary a moment later); the book merges this row with the device's copy.
function saveBestiary(name, add, game) {
  if (!activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Unknown player.');
  if (!add || typeof add !== 'object' || Array.isArray(add)) throw new Error('Bad data.');
  const key = 'Bestiary_' + name, today = today_(); let d = {};
  try { d = JSON.parse(getSettings_()[key] || '{}') || {}; } catch (e) { d = {}; }
  game = String(game || '').replace(/[^a-z0-9-]/g, '').slice(0, 24);
  Object.keys(add).slice(0, 60).forEach(k => { if (!/^[a-z]{2,24}$/.test(k)) return; const n = Math.max(1, Math.min(50, Number(add[k]) || 1));
    d[k] = d[k] ? [(Number(d[k][0]) || 0) + n, d[k][1] || today, d[k][2] || game] : [n, today, game]; });
  if (Object.keys(d).length > 120) throw new Error('Too big.');
  saveSetting_(key, JSON.stringify(d));
  return { ok: true, n: Object.keys(d).length };
}
function getBestiary(name) { let d = {}; try { d = JSON.parse(getSettings_()['Bestiary_' + name] || '{}') || {}; } catch (e) { d = {}; } return d; }
// ⭐ pd-4d: favourite pins follow the PLAYER (Aowu 2026-11-14 "player based not device based") — ONE Settings row "BestiaryPins_<Name>" = {'solo:dunk': 'garuda', …}
// (one creature per tier + move; the whole set is sent each time, so it's a choice: the newest wins). getBestiaryAll = found + pins in one trip (pins null = never saved).
const BESTIARY_PIN_KEY_ = /^(solo|duo|trio):(dunk|block|drive|dink|save|combo)$/;
function saveBestiaryPins(name, pins) {
  if (!activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Unknown player.');
  if (!pins || typeof pins !== 'object' || Array.isArray(pins)) throw new Error('Bad data.');
  const clean = {}; Object.keys(pins).slice(0, 30).forEach(k => { const v = String(pins[k] || ''); if (BESTIARY_PIN_KEY_.test(k) && /^[a-z]{2,24}$/.test(v)) clean[k] = v; });
  saveSetting_('BestiaryPins_' + name, JSON.stringify(clean));
  return { ok: true, pins: clean };
}
function getBestiaryAll(name) {
  const st = getSettings_(); let found = {}, pins = null;
  try { found = JSON.parse(st['Bestiary_' + name] || '{}') || {}; } catch (e) { found = {}; }
  if (st['BestiaryPins_' + name] != null && st['BestiaryPins_' + name] !== '') { try { pins = JSON.parse(st['BestiaryPins_' + name]) || {}; } catch (e) { pins = {}; } }
  return { found: found, pins: pins };
}

// 🎨 pd-4e: PyraDive looks follow the PLAYER (Aowu 2026-11-14) — ONE Settings row "PyraLooks_<Name>" = {ball, table, bomb}
// (🎱 BallSkins index or 'art:<id>' · 🏓 TableSkins key or 'art:<id>' · 💣 BombSkins id). The whole set each time = a choice: the newest wins.
function savePyraLooks(name, looks) {
  if (!activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Unknown player.');
  if (!looks || typeof looks !== 'object' || Array.isArray(looks)) throw new Error('Bad data.');
  const str = v => String(v == null ? '' : v), art = /^art:[A-Za-z0-9]{1,40}$/;
  const ball = str(looks.ball), table = str(looks.table || 'classic'), bomb = str(looks.bomb);
  const clean = { ball: (/^\d{1,2}$/.test(ball) || art.test(ball)) ? ball : '', table: (/^[a-z]{2,12}$/.test(table) || art.test(table)) ? table : 'classic', bomb: /^[A-Za-z0-9:_-]{0,40}$/.test(bomb) ? bomb : '' };
  saveSetting_('PyraLooks_' + name, JSON.stringify(clean));
  return { ok: true, looks: clean };
}

// ⚫⚪ gp-r2: GOpalm's stone look follows the PLAYER (plan §3b) — Settings `GoLook_<Name>` = {look, at}; the newest tap wins (a late answer never undoes a newer pick).
function saveGoLook(name, look, at) {
  name = String(name || '').slice(0, 40); look = String(look || '');
  if (!name || ['face', 'coin', 'skin', 'classic', 'gem', 'pets', 'nightday', 'cookie', 'crystal', 'cards', 'hatdove', 'palace', 'sea'].indexOf(look) < 0) return { ok: false };   // 🎨 gp-r9: + 💎 gem · 🐰 pets · gp-r11: + 🌙 nightday · 🍪 cookie · 🔮 crystal · gp-r14: + 🃏 cards · 🎩 hatdove · 🏮 palace · 🐚 sea
  if (!activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Unknown player.');
  const rec = { look: look, at: Number(at) || Date.now() };
  let old = null; try { old = JSON.parse(getSettings_()['GoLook_' + name] || 'null'); } catch (e) {}
  if (old && Number(old.at) > rec.at) return { ok: true, kept: 'newer' };
  saveSetting_('GoLook_' + name, JSON.stringify(rec));
  return { ok: true };
}
// 🧩 gp-r5: GOpalm's trick book follows the PLAYER — Settings `GoTricks_<Name>` = {s: {trickId: stars 1–3}, day: 'YYYY-MM-DD' (last 🌟 daily trick)}.
// MERGED with what is stored (the best stars per trick win, the newest day wins) — a star never goes away, two devices never undo each other.
function saveGoTricks(name, stars, day) {
  name = String(name || '').slice(0, 40);
  if (!name || !stars || typeof stars !== 'object' || Array.isArray(stars)) return { ok: false };
  if (!activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Unknown player.');
  let old = null; try { old = JSON.parse(getSettings_()['GoTricks_' + name] || 'null'); } catch (e) {}
  const s = (old && old.s && typeof old.s === 'object') ? old.s : {}, out = {};
  Object.keys(s).concat(Object.keys(stars)).slice(0, 400).forEach(id => {
    if (!/^[a-z][0-9]{1,2}$/.test(id)) return;
    const v = Math.max(Number(s[id]) || 0, Number(stars[id]) || 0); if (v >= 1) out[id] = Math.min(3, Math.round(v)); });
  const d0 = old && typeof old.day === 'string' ? old.day : '', d1 = /^\d{4}-\d{2}-\d{2}$/.test(String(day || '')) ? String(day) : '';
  saveSetting_('GoTricks_' + name, JSON.stringify({ s: out, day: d1 > d0 ? d1 : d0 }));
  return { ok: true, n: Object.keys(out).length };
}
// 📖 pp-r3b: Paintpult's Puzzle Book follows the PLAYER — Settings `PpBook_<Name>` = {s: {pageId ('a01' … 'f12'): stars 1–3}}.
// MERGED with what is stored (the best stars per page win) — a star never goes away, two devices never undo each other. Same pattern as saveGoTricks.
function savePpBook(name, stars) {
  name = String(name || '').slice(0, 40);
  if (!name || !stars || typeof stars !== 'object' || Array.isArray(stars)) return { ok: false };
  if (!activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Unknown player.');
  let old = null; try { old = JSON.parse(getSettings_()['PpBook_' + name] || 'null'); } catch (e) {}
  const s = (old && old.s && typeof old.s === 'object') ? old.s : {}, out = {};
  Object.keys(s).concat(Object.keys(stars)).slice(0, 200).forEach(id => {
    if (!/^[a-f](0[1-9]|1[0-2])$/.test(id)) return;
    const v = Math.max(Number(s[id]) || 0, Number(stars[id]) || 0); if (v >= 1) out[id] = Math.min(3, Math.round(v)); });
  saveSetting_('PpBook_' + name, JSON.stringify({ s: out }));
  return { ok: true, n: Object.keys(out).length };
}
// ➗ mq-w1: Math Quest picks follow the PLAYER (Aowu 2026-11-14) — ONE Settings row "MathQuest_<Name>" = {mode, ans, series, world,
// recent: {'<mode>:<level>': [[question keys of a round] × ≤ 3]}} (🎲 the page skips those questions). The whole object each time = a choice: the newest wins.
function saveMathPrefs(name, prefs) {
  if (!activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Unknown player.');
  if (!prefs || typeof prefs !== 'object' || Array.isArray(prefs)) throw new Error('Bad data.');
  const pickOf = (v, re, d) => re.test(String(v == null ? '' : v)) ? String(v) : d;
  const out = { mode: pickOf(prefs.mode, /^[a-z]{2,12}$/, 'classic'), ans: pickOf(prefs.ans, /^(auto|choose|type)$/, 'auto'), series: pickOf(prefs.series, /^(add|sub|mul|div|mix)$/, 'add'), world: pickOf(prefs.world, /^[a-z]{2,12}$/, 'school'), recent: {} };
  const rec = prefs.recent && typeof prefs.recent === 'object' && !Array.isArray(prefs.recent) ? prefs.recent : {};
  Object.keys(rec).slice(-40).forEach(k => {
    if (!/^[a-z]{2,12}:[0-5]$/.test(k) || !Array.isArray(rec[k])) return;
    out.recent[k] = rec[k].slice(-3).map(r => Array.isArray(r) ? r.slice(0, 30).map(x => String(x)).filter(x => /^[a-z0-9_-]{1,40}$/i.test(x)) : []);
  });
  const tk = prefs.tricks && typeof prefs.tricks === 'object' && !Array.isArray(prefs.tricks) ? prefs.tricks : {};   // ➗ mq-w3: 🤔 tricks this player has seen
  out.tricks = {}; ['en', 'th'].forEach(l => { if (Array.isArray(tk[l])) out.tricks[l] = tk[l].slice(-200).map(x => String(x)).filter(x => /^[a-z0-9_-]{1,20}$/i.test(x)); });
  let s = JSON.stringify(out);
  while (s.length > 20000 && Object.keys(out.recent).length) { delete out.recent[Object.keys(out.recent)[0]]; s = JSON.stringify(out); }
  saveSetting_('MathQuest_' + name, s);
  return { ok: true, prefs: out };
}
// 🧬 SkillKit saves (td-1, plan "TD-Stories — full plan.md" §6): ONE Settings row per player per game — "SkillTree_<game>_<Name>" =
// {ch: chapters done (only grows), last: {<hero>: SkillKit tree.save()}, lastForms} — picks + evolve forms, never a log.
const SKILL_TREE_GAMES_ = ['td-draprincess', 'td-farmer', 'td-coral', 'td-night'];   // 👨‍🌾 fd-1 · 🐙 cp-1a
// 💾 b1c (🧱 Game Baseline §5): shared save files — 3 per player per game, one Settings row each (+ ⭐ main). GameFrame `GF.saves()` keeps a device
// copy too (instant, offline) and sends a file here at checkpoints / when leaving. A file = {meta: {title, chapter, level, playSec, av…}, data: {…}, at}.
const SAVE_SLOTS_ = 3, SAVE_MAX_ = 40000;
const SAVE_GAMES_ = ['pultrick', 'stellore', 'globearth', 'glowkeep', 'creatursue', 'boxstery', 'paintpult', 'spellspin', 'gopalm', 'avateer', 'avatarealm', 'td-draprincess', 'brawenture', 'pokadif-case', 'snaketale', 'savetest', 'nogshot', 'nurterrace', 'iotaspark', 'treasode', 'ideacity'];   // games with a mid-run state (add yours) · ⛳ nog-r2a rounds
function saveCheck_(name, game, slot) {
  if (SAVE_GAMES_.indexOf(game) < 0) throw new Error('Unknown game.');
  if (!activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Unknown player.');
  const n = Number(slot); if (!(n >= 1 && n <= SAVE_SLOTS_ && Math.floor(n) === n)) throw new Error('Bad slot.');
  return 'Save_' + game + '_' + name + '_' + n;
}
function saveGameFile(name, game, slot, json) {
  const key = saveCheck_(name, game, slot); json = String(json || '');
  if (json.length > SAVE_MAX_) throw new Error('Too big — this save is ' + json.length + ' characters (max ' + SAVE_MAX_ + ').');
  let d; try { d = JSON.parse(json); } catch (e) { throw new Error('Bad data.'); }
  if (!d || typeof d !== 'object' || Array.isArray(d) || typeof d.data !== 'object') throw new Error('Bad data.');
  const old = loadGameFile_(key), gone = old && old.meta && old.meta.gone ? Number(old.at) || 0 : 0, mark = !!(d.meta && d.meta.gone);   // 🗑 avui-10: a file deleted by its player leaves a mark (meta.gone + time)
  if (gone && !mark && !(Number(d.data && d.data.born) > gone)) return { ok: true, kept: 'deleted', at: gone };   // … a copy started before that (another device still had it open) can't bring it back
  if (old && !(gone && !mark) && Number(old.at) > Number(d.at || 0)) return { ok: true, kept: 'newer', at: old.at };   // a newer copy (other device) wins
  d.at = Number(d.at) || Date.now(); d.v = 1;
  saveSetting_(key, JSON.stringify(d));
  if (game === 'nurterrace') try { CacheService.getScriptCache().remove('petSigns1'); } catch (e) { }   // 🪴 nur-r6: the bubble on "Who's playing?" is right at once
  return { ok: true, at: d.at };
}
function loadGameFile_(key) { try { const v = getSettings_()[key]; return v ? JSON.parse(v) : null; } catch (e) { return null; } }
// 🧳 av-farm7 (Aowu 2026-12-23 "Old adventure only, keep the farm"): Avateer is a farm game now. ONCE, on the first Avateer visit after the update, every
// player's Save_avateer_<Name>_<1-3> row loses the old adventure half (job, level, pets, battles, story); a file with no farm progress is emptied.
// Only those rows (+ a ⭐ SaveMain_avateer_<Name> that pointed at an emptied file) are written; other games' rows are never touched. A row it can't read stays as it is.
const AV_FARM_GEN_ = 2;
function avFarmClean_(file) {   // → the file without its old half · null = nothing of the farm in it (same rule as Avateer.html farmClean)
  const d = file && file.data; if (!d || typeof d !== 'object' || Number(d.gen) >= AV_FARM_GEN_) return file;
  const KEYS = ['lv', 'xp', 'coins', 'job', 'pet', 'pet2', 'pets', 'petName', 'help', 'look', 'lk', 'sets', 'set', 'treats', 'yard', 'snacks', 'pudHome', 'allies', 'story', 'star', 'xpInit'];
  const some = v => Array.isArray(v) ? v.some(some) : v && typeof v === 'object' ? (typeof v.s === 'number' && 'w' in v ? v.s >= 0 : Object.keys(v).some(k => k !== 'v' && some(v[k]))) : typeof v === 'number' ? v > 0 : !!v;   // a bed {s, w} counts once something is planted (s ≥ 0)
  const farm = f => !!f && typeof f === 'object' && Object.keys(f).some(k => ['v', 'day', 'tool'].indexOf(k) < 0 && some(f[k]));
  if (!farm(d.farm) && !Object.keys(d.isles || {}).some(k => some(d.isles[k]))) return null;
  KEYS.forEach(k => { delete d[k]; }); d.gen = AV_FARM_GEN_; const m = file.meta || {}; file.meta = { title: m.title, name: m.name, playSec: m.playSec }; return file;
}
function avFarmSweep_() {
  if (String(getSettings_().Avateer_FarmGen || '') === String(AV_FARM_GEN_)) return 0;
  const lock = LockService.getScriptLock(); try { lock.waitLock(10000); } catch (e) { return 0; }   // busy → the next visit does it
  let n = 0; try {
    if (String(getSettings_().Avateer_FarmGen || '') === String(AV_FARM_GEN_)) return 0;
    const sh = getSettingsSheet_(), rows = sh.getDataRange().getValues(), gone = {}, put = (i, v) => { sh.getRange(i + 1, 2, 1, 2).setValues([[v, new Date()]]); n++; };
    rows.forEach((r, i) => { const m = /^Save_avateer_(.+)_([1-3])$/.exec(String(r[0] || '')); if (!i || !m || !r[1]) return; let o = null; try { o = JSON.parse(r[1]); } catch (e) { return; }
      if (!o || typeof o.data !== 'object' || !o.data || Number(o.data.gen) >= AV_FARM_GEN_) return; const c = avFarmClean_(o); if (!c) gone[m[1] + '|' + m[2]] = 1; put(i, c ? JSON.stringify(c) : ''); });
    rows.forEach((r, i) => { const m = /^SaveMain_avateer_(.+)$/.exec(String(r[0] || '')); if (i && m && gone[m[1] + '|' + Number(r[1])]) put(i, ''); });
    saveSetting_('Avateer_FarmGen', String(AV_FARM_GEN_));
  } finally { lock.releaseLock(); } return n;
}
function getGameFiles(name, game) {   // the 3 file cards (meta only, no data) + ⭐ main
  saveCheck_(name, game, 1); if (game === 'avateer') avFarmSweep_(); const st = getSettings_(), files = [];
  for (let i = 1; i <= SAVE_SLOTS_; i++) { let f = null; try { f = st['Save_' + game + '_' + name + '_' + i] ? JSON.parse(st['Save_' + game + '_' + name + '_' + i]) : null; } catch (e) { f = null; }
    files.push(f ? { slot: i, meta: f.meta || {}, at: Number(f.at) || 0, size: JSON.stringify(f).length } : { slot: i, empty: true }); }
  return { game: game, files: files, main: Number(st['SaveMain_' + game + '_' + name]) || 0 };
}
function loadGameFile(name, game, slot) { if (game === 'avateer') avFarmSweep_(); const f = loadGameFile_(saveCheck_(name, game, slot)); return f ? { slot: Number(slot), meta: f.meta || {}, data: f.data || {}, at: Number(f.at) || 0, now: Date.now() } : null; }
function deleteGameFile(name, game, slot) { saveSetting_(saveCheck_(name, game, slot), ''); return { ok: true }; }
function setMainGameFile(name, game, slot) { saveCheck_(name, game, slot); saveSetting_('SaveMain_' + game + '_' + name, String(Number(slot))); return { ok: true, main: Number(slot) }; }
function saveSkillTree(name, game, json) {
  if (SKILL_TREE_GAMES_.indexOf(game) < 0) throw new Error('Unknown game.');
  if (!activePlayers_(listProfilesFull()).some(p => p.Name === name)) throw new Error('Unknown player.');
  json = String(json || ''); if (json.length > 6000) throw new Error('Too big.');
  let d; try { d = JSON.parse(json); } catch (e) { throw new Error('Bad data.'); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('Bad data.');
  const key = 'SkillTree_' + game + '_' + name; let old = {};
  try { old = JSON.parse(getSettings_()[key] || '{}') || {}; } catch (e) { old = {}; }
  d.ch = Math.max(Number(old.ch) || 0, Math.min(6, Number(d.ch) || 0));
  saveSetting_(key, JSON.stringify(d));
  return { ok: true, ch: d.ch };
}
// (r31+11m-2+11j+11i-C+11x-3+11y-4+sb-4+news-1+pp-4+ebr-4+11j-b4+11j-S4+11j-S5+11j-S6+11i-H+ebr-5+bc-1+bc-4+modes-1+modes-2+off-2+gr-4+wd-13+gs-4+mg-1+ebr-6+gro-1+off-8+bp-1+bp-1+bp-2+bp-2+bp-2+bp-2+bp-2+bp-2+bp-3+bp-3+bp-4+bp-4+bp-4+bp-4+bp-5+bp-5+bp-5+bp-5+bp-5+bp-5+sb2-2+sk-1+bs-1+le-1+dict-1+as-1+as-2+ck-1b+p3a+lk-1c+nz-1+size-1+td-1+pd-1+bo-1+pk-1+sc-1+pd-2b+pd-2c+bo-2a+pd-3a+bo-2b+pd-3b+pk-2a+pd-3c+sc-2a+bo-2c+pk-2b+pk-3a+bo-3a+bo-3b+pk-3b+sc-2b+pd-4a+pk-3d+pd-4b+bo-3c+pd-4c+pd-4d+pd-4d2+sc-2d+pd-4e+sm-0+sm-1+b1b+b1c+gr-23+mm-1+wd-1+mq-w1+gr-2b+mm-3+mq-w2+pd-5b+mq-w3+mq-t1+mm-5+sc-3a+sc-3b+sc-3c+st-1+fx-1a+mq-w4+mq-w5+24j-a+sc-3d+sc-4a+sc-4b+sc-4c+sc-4d+sc-4d2+av-r0b+ip-1+24u-a+av-r0c+fd-1a+av-r0d3+fd-1b+ip-3d+gl-r24+av-r0e3+ip-4a+bo-10b+ar-r0b+b3b4+s1+s2a+s2b+s2c+ar-7+ip-4b+av-r0i+s3+mo-3+ip-4c+an-2+an-4+b4a+s4a+av-wear2+b6a+s-brawl+lk-pp1+lk-wd1+b6b+ar-r1c-b+ip-4d+pk-7a+s-sla+mo-10+ip-4e+b6e+ar-r2-1b+mo-12+ip-5+b6d+24y-b+ip-4f+pk-7f+24y-c+mo-14+pk-7b+24y-d+ip-6a+mo-13+lk-8b+mo-15+ar-r2-5+av-naga4+ip-7a+pk-7c+od-1+lk-8c+sw-1b+ip-7c+lk-8d+mo-18+lk-8e+lk-9a+pd-s+bo-cover+b5a+lk-9b+pd-cover+bo-mo+lk-9c+s-bo+lk-9c2+pdmo+av-naga6+lk-8f+mo-19+lk-8g+lk-9d+mo-20+av-asura-b1+mo-21+ip-9+ar-r2-6b+mo-23+mo-24+av-s1a+ip-10+mo-25+mo-26+mo-27+mo-28+av-s2a1+ip-11+mo-30+ip-12+gr-13+ip-13+24lf-s+mo-33+gr-13b+gr-15a+ip-6c+mo-35+b5c+s-td+gr-15c+mo-36+ip-15+mo-37+24ink-x3+il1-shell+3d-t0+gp-r0+cc-r0+ss-r0+mo-39+iw-r1+cw-r0+ss-r1+iw-r2+gp-r2+iw-r3+paintpult-r0+wp-1+ss-r2+cw-r1+pp-r1+fbm-1+cc-r3a+wp-5+cc-r3b+gp-r5+iw-r6b+cw-r3a+ip-18+cw-r3b+pb-r0+cw-r3c+gp-r6+iw-r8b+fd-3c+iw-r9b+fl-c1+ss-r4+iw-r10b+gp-r9+iw-r11b+cc-r5+ck-sp1+cc-r6+db-r0a+pp-r3b+iw-r12+fl-c2+iw-r13+av-3d1+gp-r11+db-r0b2+db-r0b3+nog-r1+cp-1a+db-r1a+tg-r0+fl-c4a+fl-c4b+av-3d3a-f+lb-2+db-r1c2+db-r1e1+sort-b1+sort-b1b+ty-r0+db-r1d2+bg-3+bg-4+gd-r0+nog-r3a+av-farm2+nog-r3b+nog-r3d+nog-r4a+gd-r4a+3d-sp1+gd-r4b+gd-r4c+gd-r5a+lp-1+pic-1+cs-r0+fb-ph1+pk-0+pb-r1c+wd2-0+gd-r9a+3d-gk1+gk-r0+c3-mz2+c3-st1+c3-pb2+3d-idle1+3d-base1+3d-skirt2+gr-33+3d-scap1+ge-r0+av-farm7+snd-1+snd-2a+wd2-lc2a+wd2-lc2b+nb-r1+nb-r2+snd-2c+3d-tex1+ge-r1+pul-r0+st-r0+3d-solid1+snd-2b+snd-2s+snd-2d+cp-3b+av-farm6e+nb-r4+snd-5b+rf-1b+avui-10+c3-bd2+snd-6a+vfx-14+b5d+gd-r9e+ar3-1b+fit-1+gp-r14+nog-r6b+nog-ch5+wd2-gg1+3d-night1+pk-7e4+fl-d1+ss-r5+iw-sp1+cc-sw1+cs-r15+cs-r15d+nur-r1+ff-d9+nur-r3+3d-bs2) END OF Code.gs

;
/* ===== GameData.gs ===== */
// GameData.gs — STEAM Playground DATA tables (📏 File Split S1, 2026-11-18: moved WORD FOR WORD out of Code.gs,
// which had grown to 445 KB; house rule ≈ 300 KB a file). Apps Script runs every .gs file in ONE shared global
// scope, so Code.gs (and every other .gs file) uses these tables exactly as before.
//
// ✏️ NEW ROWS GO HERE: MODES_ · MODE_GROUPS_ · BUILT_IN_GAMES · LEVEL_GAMES · FEAT_DEFS · TITLE_DEFS · ITEM_LINES ·
//    RIDE_ONS · DAILY_GOALS (+ MAZE_LEVEL_NAMES · PP_THEMES_ · SNAKE_WORLDS_ · SNAKE_GAMES_ · SNAKE_STEP_RULES_ ·
//    SNAKE_STEP_HOW_ · SNAKE_TYPE_RULES_ · W_ — what the tables need while loading).
//    A patch script finds a table's file with Test Harness/gamedata_file.py → table_file(app_dir, 'FEAT_DEFS').
// 🔒 RULE: nothing in this file may NEED Code.gs while the file loads — Code.gs names only INSIDE functions
//    (featVal_, getProgress, snakeSkinsFor_, MINI_IDS_ …), so the order Apps Script runs the files in never
//    matters. tools/check.mjs refuses a top-level name declared in two .gs files ("already declared" = dead app).

/* ============ 📏 MODES_ (from Code.gs) ============ */
// One row per way to play INSIDE a game, so the Dashboard (🎯 Try a mode), the Gameroom (mode chips + ✨ strip) and the
// game itself (✨ Also try) can point at modes a player hasn't played yet.
//   game  = the Gameroom card / Games-tab GameID the mode belongs to · id = mode id (?page=<route>&mode=<id> opens it after the player pick)
//   tried = how we know a player has played it: {board: GameID} Scores rows (+ theme: text the Theme column contains / themeStart: text it starts with)
//           · {feat: [[game, stat], …]} any of these feats > 0 · {setting: 'Prefix_'} Settings '<Prefix><Name>'
//           (+ always the ModesTried_<Name> ledger, written by the game the first time the mode starts — markModeTried).
//   added = 'yyyy-mm-dd' when the mode came out → a 🆕 Dashboard card for 7 days.
const MODES_ = [
  { game: 'number-grid', id: 'spots', icon: '🧺', name: 'Digitinct Picnic Spots', pitch: 'Seat your family on the picnic blankets!', route: 'numbergrid', added: '2026-12-11', tried: { board: 'picnic-spots' } },   // 🧺 dg-3c
  { game: 'avatarealm', id: 'skirmish', icon: '⚔️', name: 'AvataRealm Skirmish', pitch: 'Build a town, train Minivatars, win!', route: 'avatarealm', added: '2026-11-20', tried: { board: 'avatarealm' } },   // 🏰⚔️ ar-r1c-b
  { game: 'tdstories', id: 'draprincess', icon: '🐉', name: 'Dra-Princess Diary', pitch: 'A dragon + princess vs every suitor!', route: 'tdstories', added: '2026-11-14', tried: { board: 'td-draprincess' } },
  { game: 'tdstories', id: 'farmer', icon: '👨‍🌾', name: 'Farmer Delusion', pitch: 'Plant a maze so long the bank gives up', route: 'tdstories', added: '2026-11-17', tried: { board: 'td-farmer' } },   // 👨‍🌾 fd-1b
  { game: 'tdstories', id: 'coral', icon: '🐙', name: 'Coral Keeper', pitch: 'Grow coral and wash the trash-bots clean', route: 'tdstories', added: '2026-12-05', tried: { board: 'td-coral' } },   // 🐙 cp-1a
  { game: 'tdstories', id: 'night', icon: '🐱', name: 'Night Market Guardian', pitch: 'Sell by day, feed hungry ghosts by night', route: 'tdstories', added: '2027-01-02', tried: { board: 'td-night' } },   // 🏮 nm-1a
  { game: 'artifactory', id: 'whittle', icon: '🔪', name: 'Artifactory Whittling', pitch: 'Carve a spoon — always away from you', route: 'artifactory', added: '2026-11-09', tried: { feat: [['artifactory', 'whittle']] } },
  { game: 'artifactory', id: 'print', icon: '🖨️', name: 'Artifactory 3D printing', pitch: 'Draw a shape and print it layer by layer', route: 'artifactory', added: '2026-11-09', tried: { feat: [['artifactory', 'print']] } },
  { game: 'artifactory', id: 'nature', icon: '🌿', name: 'Artifactory Nature crafts', pitch: 'Weave a hat, press flowers in resin', route: 'artifactory', added: '2026-11-09', tried: { feat: [['artifactory', 'nature']] } },
  { game: 'artifactory', id: 'lab', icon: '🧪', name: 'Artifactory Material lab', pitch: 'Make bronze, glass and dyes yourself', route: 'artifactory', added: '2026-11-09', tried: { feat: [['artifactory', 'lab']] } },
  { game: 'artifactory', id: 'planer', icon: '🪚', name: 'Artifactory Planer', pitch: 'Plane a rough plank flat and smooth', route: 'artifactory', added: '2026-11-09', tried: { feat: [['artifactory', 'planer']] } },
  { game: 'artifactory', id: 'weld', icon: '🔥', name: 'Artifactory Welding', pitch: 'Follow the seam with a steady hand', route: 'artifactory', added: '2026-11-09', tried: { feat: [['artifactory', 'weld']] } },
  { game: 'artifactory', id: 'forge', icon: '⚒️', name: 'Artifactory Forge', pitch: 'Heat it orange, hammer it into shape', route: 'artifactory', added: '2026-11-09', tried: { feat: [['artifactory', 'forge']] } },
  { game: 'artifactory', id: 'pottery', icon: '🏺', name: 'Artifactory Pottery', pitch: 'Shape spinning clay, fire it in the kiln', route: 'artifactory', added: '2026-11-09', tried: { feat: [['artifactory', 'pottery']] } },
  { game: 'artifactory', id: 'sew', icon: '🧵', name: 'Artifactory Loom', pitch: 'Weave a pattern for a cape or scarf', route: 'artifactory', added: '2026-11-09', tried: { feat: [['artifactory', 'sew']] } },
  { game: 'artifactory', id: 'light', icon: '🔌', name: 'Artifactory Light-up', pitch: 'Close the circuit — make it glow!', route: 'artifactory', added: '2026-11-09', tried: { feat: [['artifactory', 'light']] } },
  { game: 'artifactory', id: 'lathe', icon: '🌀', name: 'Artifactory Lathe', pitch: 'Carve a cup, yo-yo or trophy as it spins', route: 'artifactory', added: '2026-11-08', tried: { feat: [['artifactory', 'lathe']] } },
  { game: 'artifactory', id: 'stone', icon: '💎', name: 'Artifactory Gems', pitch: 'Polish a stone, cut a sparkling gem', route: 'artifactory', added: '2026-11-08', tried: { feat: [['artifactory', 'stone']] } },
  { game: 'artifactory', id: 'finish', icon: '🎨', name: 'Artifactory Finish', pitch: 'Paint, varnish and engrave your name', route: 'artifactory', added: '2026-11-08', tried: { feat: [['artifactory', 'finish']] } },
  { game: 'geoscout', id: 'journey', icon: '📖', name: 'GeoScout Journey', pitch: 'Story chapters with number friends', route: 'geoscout', added: '2026-11-09', tried: { feat: [['geoscout', 'journeys']] } },
  { game: 'geoscout', id: 'scale', icon: '⚖️', name: 'GeoScout Scale', pitch: 'More, less or the same? Weigh yourself!', route: 'geoscout', added: '2026-11-08', tried: { board: 'geoscout', themeStart: '⚖️ Scale' } },
  { game: 'geoscout', id: 'shape', icon: '🔷', name: 'GeoScout Shape builder', pitch: 'Build squares, rectangles and steps', route: 'geoscout', added: '2026-11-08', tried: { board: 'geoscout', themeStart: '🔷 Shape builder', feat: [['geoscout', 'shapes']] } },
  { game: 'geoscout', id: 'tens', icon: '🔟', name: 'GeoScout Tens tower', pitch: 'Ten ones snap into a ten-tower!', route: 'geoscout', added: '2026-11-08', tried: { board: 'geoscout', themeStart: '🔟 Tens tower', feat: [['geoscout', 'tens']] } },
  { game: 'geoscout', id: 'next', icon: '🧩', name: 'GeoScout What comes next', pitch: 'Find the pattern!', route: 'geoscout', added: '2026-11-08', tried: { board: 'geoscout', themeStart: '🧩 What comes next', feat: [['geoscout', 'patterns']] } },
  { game: 'geoscout', id: 'frac', icon: '🍕', name: 'GeoScout Fractions', pitch: 'Which pizza slice is bigger?', route: 'geoscout', added: '2026-11-08', tried: { board: 'geoscout', themeStart: '🍕 Fractions', feat: [['geoscout', 'fractions']] } },
  { game: 'geoscout', id: 'wobble', icon: '🏗️', name: 'GeoScout Wobble tower', pitch: 'Stack to the EXACT height', route: 'geoscout', added: '2026-11-08', tried: { board: 'geoscout', themeStart: '🏗️ Wobble tower', feat: [['geoscout', 'wobble']] } },
  { game: 'geoscout', id: 'battle', icon: '⚔️', name: 'GeoScout Tower battle', pitch: '2 players — higher or lower wins!', route: 'geoscout', added: '2026-11-08', tried: { feat: [['geoscout', 'battles']] } },
  { game: 'geoscout', id: 'count', icon: '🧱', name: 'GeoScout Count', pitch: 'Snap and split blocks to make the number', route: 'geoscout', added: '2026-11-08', tried: { board: 'geoscout', themeStart: '🧱 Count' } },
  { game: 'wisdeck', id: 'quiz', icon: '🧠', name: 'WisQuiz', pitch: 'Pick a category, win cards!', route: 'wisdeck', tried: { board: 'wisdeck' } },
  { game: 'wisdeck', id: 'buzz', icon: '🔔', name: 'WisBuzz', pitch: '2–4 players — buzz in first!', route: 'wisdeck', tried: { feat: [['wisdeck', 'buzzWins'], ['wisdeck', 'buzzRight']] } },
  { game: 'wisdeck', id: 'daily', icon: '📅', name: 'WisDaily', pitch: '5 questions, once a day', route: 'wisdeck', tried: { feat: [['wisdeck', 'daily']] } },
  { game: 'wisdeck', id: 'count', icon: '🔢', name: 'WisCount', pitch: 'Card battle — best 3 of 5', route: 'wisdeck', tried: { board: 'wiscount', feat: [['wiscount', 'games']] } },
  { game: 'wisdeck', id: 'jack', icon: '🂡', name: 'WisJack', pitch: 'Get as close to 20 as you can', route: 'wisdeck', tried: { board: 'wisjack', feat: [['wisjack', 'games']] } },
  { game: 'wisdeck', id: 'learn', icon: '📚', name: 'WisLearn', pitch: 'Flip and read the cards', route: 'wisdeck', tried: null },
  { game: 'snakeast', id: 'feast', icon: '🍎', name: 'Snakeast', pitch: 'Eat, grow, reach the length!', route: 'snakize', tried: { board: 'snakeast', feat: [['snakeast', 'games']] } },
  { game: 'snakeast', id: 'endless', icon: '♾️', name: 'Snakeast Endless', pitch: 'Grow forever — beat your best!', route: 'snakize', tried: { feat: [['snakeast', 'endless']] } },
  { game: 'snakeast', id: 'gate', icon: '🧭', name: 'Snakigate', pitch: 'Steer anywhere — be the longest!', route: 'snakize', tried: { board: 'snakigate', feat: [['snakigate', 'games']] } },
  { game: 'snakeast', id: 'castle', icon: '🏰', name: 'Snakastle', pitch: 'Loop back home to grab land!', route: 'snakize', tried: { board: 'snakastle', feat: [['snakastle', 'games']] } },
  { game: 'snakeast', id: 'tale', icon: '📜', name: 'Snaketale', pitch: 'Story quests from your family', route: 'snakize', tried: { setting: 'Snaketale_', feat: [['snaketale', 'stages']] } },
  { game: 'brawl-buddies', id: 'battle', icon: '🥊', name: 'Brawl Battle', pitch: 'Bonk your buddy, cartoon style!', route: 'brawlbuddies', tried: { board: 'brawl-buddies', feat: [['brawl-buddies', 'matches']] } },
  { game: 'brawl-buddies', id: 'brawenture', icon: '🗺️', name: 'Brawenture', pitch: 'Bonk baddies, rescue the family!', route: 'brawlbuddies', tried: { board: 'brawenture', feat: [['brawenture', 'runs']] }, added: '2026-11-08' },
  { game: 'soul-bopper', id: 'battle', icon: '⚔️', name: 'Battle', pitch: 'Last one standing wins!', route: 'soulbopper', tried: { feat: [['soul-bopper', 'bestWin']] } },
  { game: 'soul-bopper', id: 'classic', icon: '💩', name: 'Classic Avatar', pitch: 'Poo bombs — even when you\'re out!', route: 'soulbopper', tried: { feat: [['soul-bopper', 'pooGames']] } },
  { game: 'soul-bopper', id: 'hold', icon: '🏳️', name: 'Hold the land', pitch: 'Stand in the glowing zone!', route: 'soulbopper', tried: { feat: [['soul-bopper', 'holdSecs'], ['soul-bopper', 'holdWins']] } },
  { game: 'soul-bopper', id: 'stage', icon: '🗺️', name: 'Stage', pitch: '7 worlds, stages and bosses!', route: 'soulbopper', tried: { board: 'soul-bopper', feat: [['soul-bopper', 'stages']] } },
  { game: 'polyplot', id: 'classic', icon: '⬜', name: 'Classic', pitch: 'Close a shape, make it yours!', route: 'polyplot', tried: { board: 'polyplot', theme: '· Classic ·' } },
  { game: 'polyplot', id: 'hunt', icon: '🏹', name: 'Hunt', pitch: 'Catch creatures, grab coins!', route: 'polyplot', tried: { feat: [['polyplot', 'huntGames']] } },
  { game: 'polyplot', id: 'fort', icon: '🏰', name: 'Fortiplot', pitch: 'Build towers, knock theirs down!', route: 'polyplot', tried: { board: 'polyplot', theme: '· Fortiplot ·', feat: [['polyplot', 'fortWins']] } },
  { game: 'polyplot', id: 'coop', icon: '🛡️', name: 'Co-op waves', pitch: 'Team up against monster waves!', route: 'polyplot', tried: { feat: [['polyplot', 'bestWave']] } },
  { game: 'alignext', id: 'drop', icon: '🔴', name: 'Drop', pitch: 'Drop discs, make a line!', route: 'alignext', tried: { board: 'alignext', feat: [['alignext', 'games']] } },
  { game: 'alignext', id: 'omni', icon: '❌', name: 'Omnifile Classic', pitch: 'Put your piece anywhere!', route: 'alignext', tried: { board: 'omnifile', feat: [['omnifile', 'games']] } },
  { game: 'alignext', id: 'stack', icon: '♟️', name: 'Omnifile Stack', pitch: 'Big pieces cover small ones!', route: 'alignext', tried: { board: 'omnifile', theme: '· stack', feat: [['omnifile', 'stackWins'], ['omnifile', 'covers']] } },
  { game: 'beat-corner', id: 'corner', icon: '🎵', name: 'Corners', pitch: 'Hit the beats in 4 corners!', route: 'beatcorner', tried: { board: 'beat-corner' } },
  { game: 'beat-corner', id: 'piano', icon: '🎹', name: 'Piano', pitch: 'Play the falling notes!', route: 'beatcorner', tried: { board: 'beat-piano' }, added: '2026-11-08' },
  { game: 'beat-corner', id: 'drums', icon: '🥁', name: 'Drums', pitch: 'Bang a drum kit that grows!', route: 'beatcorner', tried: { board: 'beat-drums' }, added: '2026-11-08' },
  { game: 'beat-corner', id: 'band', icon: '🎸', name: 'Band', pitch: 'Play a song with a friend!', route: 'beatcorner', tried: { feat: [['beat-piano', 'bandSongs'], ['beat-drums', 'bandSongs']] }, added: '2026-11-08' },
  { game: 'beat-corner', id: 'maker', icon: '🎼', name: 'Song Maker', pitch: 'Make your own song!', route: 'beatcorner', tried: { feat: [['beat-piano', 'songsMade']] }, added: '2026-11-08' },
  { game: 'eyes-brain', id: 'classic', icon: '🔢', name: 'Classic', pitch: 'Remember the digits!', route: 'eyesbrain', tried: { board: 'eyes-brain', themeStart: '🔢 Classic' } },
  { game: 'eyes-brain', id: 'backwards', icon: '🔁', name: 'Backwards', pitch: 'See 123, type 321!', route: 'eyesbrain', tried: { board: 'eyes-brain', themeStart: '🔁 Backwards', feat: [['eyes-brain', 'backPerfects']] } },
  { game: 'eyes-brain', id: 'challenge', icon: '🏔️', name: 'Challenge', pitch: 'One more digit each time!', route: 'eyesbrain', tried: { board: 'eyes-brain', themeStart: '🏔️ Challenge', feat: [['eyes-brain', 'challenge']] } },
  { game: 'eyes-brain', id: 'letters', icon: '🔤', name: 'Numbers + letters', pitch: 'Remember numbers AND letters', route: 'eyesbrain', tried: { board: 'eyes-brain', themeStart: '🔤 Numbers + letters' } },
  { game: 'eyes-brain', id: 'colour', icon: '🎨', name: 'Colour digits', pitch: 'Every digit has a colour', route: 'eyesbrain', tried: { board: 'eyes-brain', themeStart: '🎨 Colour digits' } },
  { game: 'eyes-brain', id: 'listen', icon: '👂', name: 'Listen', pitch: 'Hear it, then type it back', route: 'eyesbrain', tried: { board: 'eyes-brain', themeStart: '👂 Listen', feat: [['eyes-brain', 'listenPerfects']] } },
  { game: 'eyes-brain', id: 'chain', icon: '➕', name: 'Chain', pitch: 'Take turns adding a digit', route: 'eyesbrain', tried: { board: 'eyes-brain', themeStart: '➕ Chain', feat: [['eyes-brain', 'chainWins']] } },
  { game: 'eyes-brain', id: 'word', icon: '📝', name: 'Word mode', pitch: 'Remember short words', route: 'eyesbrain', tried: { board: 'eyes-brain', themeStart: '📝 Word mode' } },
  { game: 'eyes-brain', id: 'shapes', icon: '🧩', name: 'Shapes', pitch: 'Remember shape patterns', route: 'eyesbrain', tried: { board: 'eyes-brain', themeStart: '🧩 Shapes' } },
  { game: 'eyes-brain', id: 'daily', icon: '🎯', name: 'Today\'s family number', pitch: 'Today\'s 12: digits + letters!', route: 'eyesbrain', tried: { feat: [['eyes-brain', 'daily']] } },
  { game: 'georead', id: 'phonics', icon: '🔊', name: 'Phonics', pitch: 'Tap the sounds, bump the word!', route: 'georead', tried: { board: 'georead', themeStart: '🔊 Phonics', feat: [['georead', 'blends']] }, added: '2026-11-08' },
  { game: 'georead', id: 'build', icon: '🧱', name: 'Word builder', pitch: 'See the picture, build the word', route: 'georead', tried: { board: 'georead', themeStart: '🧱 Word builder', feat: [['georead', 'built']] }, added: '2026-11-08' },
  { game: 'georead', id: 'rhyme', icon: '🔁', name: 'Rhyme time', pitch: 'cat · hat · bat — swap a box!', route: 'georead', tried: { board: 'georead', themeStart: '🔁 Rhyme time', feat: [['georead', 'rhymes']] }, added: '2026-11-08' },
  { game: 'georead', id: 'sight', icon: '👀', name: 'Sight words', pitch: 'Tap the word you hear, quick!', route: 'georead', tried: { board: 'georead', themeStart: '👀 Sight words', feat: [['georead', 'sight']] }, added: '2026-11-08' },
  { game: 'georead', id: 'trace', icon: '✏️', name: 'Trace', pitch: 'Draw Aa–Zz with your finger', route: 'georead', tried: { board: 'georead', themeStart: '✏️ Trace', feat: [['georead', 'traced']] }, added: '2026-11-08' },
  { game: 'georead', id: 'case', icon: '🅰️', name: 'Big and small', pitch: 'Match A with a!', route: 'georead', tried: { board: 'georead', themeStart: '🅰️ Big and small', feat: [['georead', 'cases']] }, added: '2026-11-08' },
  { game: 'georead', id: 'story', icon: '📖', name: 'Story read', pitch: 'Words light up as they are read', route: 'georead', tried: { board: 'georead', themeStart: '📖 Story read', feat: [['georead', 'stories']] }, added: '2026-11-08' },
  { game: 'georead', id: 'types', icon: '🗂️', name: 'Word types', pitch: 'Naming, doing, describing words', route: 'georead', tried: { board: 'georead', themeStart: '🗂️ Word types', feat: [['georead', 'sorted']] }, added: '2026-11-08' },
  { game: 'georead', id: 'journey', icon: '🗺️', name: 'Letter Journey', pitch: 'Walk the Alphabet Road!', route: 'georead', tried: { setting: 'GeoJourney_', feat: [['georead', 'chapters']] }, added: '2026-11-08' },
  { game: 'pyraspike', id: 'beach', icon: '🏖️', name: 'PyraSpike Beach 2v2', pitch: 'Beach volleyball — bump, set, DUNK!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🏖️ Beach 2v2', feat: [['pyraspike', 'm_beach']] } },
  { game: 'pyraspike', id: 'small', icon: '🏫', name: 'PyraSpike Small 3v3', pitch: 'Drive, Dink, Dunk — 3 a side!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🏫 Small 3v3', feat: [['pyraspike', 'm_small']] } },
  { game: 'pyraspike', id: 'full', icon: '🏟️', name: 'PyraSpike Full 6v6', pitch: 'The big arena — 6 a side!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🏟️ Full 6v6', feat: [['pyraspike', 'm_full']] } },
  { game: 'pyraspike', id: 'strikesolo', icon: '🦶', name: 'PyraStrike 1v1', pitch: 'Sepak takraw — feet only, 3 touches!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🦶 Strike 1v1', feat: [['pyraspike', 'm_strikesolo']] } },
  { game: 'pyraspike', id: 'strikeduo', icon: '🦵', name: 'PyraStrike Duo 2v2', pitch: 'Trap, head it, ROLL STRIKE!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🦵 Strike Duo 2v2', feat: [['pyraspike', 'm_strikeduo']] } },
  { game: 'pyraspike', id: 'strikeregu', icon: '🧶', name: 'PyraStrike Regu 3v3', pitch: 'Team takraw — bicycle kicks!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🧶 Strike Regu 3v3', feat: [['pyraspike', 'm_strikeregu']] } },
  { game: 'pyraspike', id: 'hoop', icon: '⭕', name: 'Hoop Takraw', pitch: 'Kick it through the hanging hoop!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '⭕ Hoop Takraw', feat: [['pyraspike', 'm_hoop']] } },
  { game: 'pyraspike', id: 'sparksolo', icon: '⚡', name: 'PyraSpark 1v1', pitch: 'Net-table: one bounce, no hands, EDGE!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '⚡ Spark 1v1', feat: [['pyraspike', 'm_sparksolo']] } },
  { game: 'pyraspike', id: 'sparkduo', icon: '🌩️', name: 'PyraSpark Duo 2v2', pitch: 'Pass to your partner, then send it back!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🌩️ Spark Duo 2v2', feat: [['pyraspike', 'm_sparkduo']] } },
  { game: 'pyraspike', id: 'zonehits', icon: '🎯', name: 'PyraDive Zone Hits', pitch: 'Training: hit the glowing zone!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🎯 Zone Hits', feat: [['pyraspike', 'm_zonehits']] } },
  { game: 'pyraspike', id: 'combo', icon: '🔗', name: 'PyraDive Body Combo', pitch: 'Training: trap, pop, SMASH!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🔗 Body Combo', feat: [['pyraspike', 'm_combo']] } },
  { game: 'pyraspike', id: 'rallyrun', icon: '🏃', name: 'PyraDive Rally Run', pitch: 'Training: the ball gets faster!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🏃 Rally Run', feat: [['pyraspike', 'm_rallyrun']] } },
  { game: 'pyraspike', id: 'juggle', icon: '🤹', name: 'PyraDive Juggle', pitch: 'Training: keep it up — foot, knee, head!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🤹 Juggle', feat: [['pyraspike', 'm_juggle']] } },
  { game: 'pyraspike', id: 'party', icon: '🌀', name: 'Spark Party', pitch: 'A bouncy ball + extra balls at once!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🌀 Spark Party', feat: [['pyraspike', 'm_party']] } },
  { game: 'pyraspike', id: 'cups', icon: '🏆', name: 'PyraDive Cups', pitch: 'Knock-out cups: 4 · 8 · 👑 Family Cup!', route: 'pyradive', added: '2026-11-14', tried: { board: 'pyraspike', themeStart: '🏆 Cup of 4', feat: [['pyraspike', 'm_cupfour'], ['pyraspike', 'm_cupeight'], ['pyraspike', 'm_familycup']] } },
  { game: 'pokadif', id: 'spot', icon: '🖼️', name: 'Find the Difference', pitch: 'Two pictures — poke every change!', route: 'pokadif', added: '2026-11-14', tried: { board: 'pokadif', themeStart: '🖼️ Spot' } },
  { game: 'pokadif', id: 'detective', icon: '🕵️', name: 'Detective Adventure', pitch: 'Solve a case: find · read · crack!', route: 'pokadif', added: '2026-11-14', tried: { board: 'pokadif-case' } },
  { game: 'pokadif', id: 'arcade', icon: '⏱️', name: 'Photo Hunt Arcade', pitch: 'Speed run to the 🏁 — beat your time!', route: 'pokadif', added: '2026-11-14', tried: { board: 'pokadif-arcade' } },
  { game: 'pokadif', id: 'blink', icon: '👁️', name: 'Blink', pitch: 'One picture blinks — what changed?', route: 'pokadif', added: '2026-11-14', tried: { board: 'pokadif', themeStart: '👁️ Blink' } },
  { game: 'pokadif', id: 'odd', icon: '🎯', name: 'Odd One Out', pitch: 'Poke the one that doesn\'t belong!', route: 'pokadif', added: '2026-11-14', tried: { board: 'pokadif', themeStart: '🎯 Odd One Out' } },
  { game: 'pokadif', id: 'race', icon: '👥', name: 'Race', pitch: 'Two detectives — first poke wins!', route: 'pokadif', added: '2026-11-20', tried: {} },   // 🔍 pk-7b (owed since pk-4d)
  { game: 'sciencetory', id: 'mechanic', icon: '⚙️', name: 'Sciencetory Mechanic', pitch: 'Test your crafted things!', route: 'sciencetory', added: '2026-11-14', tried: { board: 'sciencetory', themeStart: '⚙️ Mechanic' } },
  { game: 'sciencetory', id: 'chem', icon: '⚗️', name: 'Sciencetory Chemistry', pitch: 'Hunt elements, build molecules!', route: 'sciencetory', added: '2026-11-14', tried: { board: 'sciencetory', themeStart: '⚗️ Chemistry' } },   // ⚗️ sc-2a
  { game: 'sciencetory', id: 'quantum', icon: '⚛️', name: 'Sciencetory Quantum', pitch: 'Build atoms from tiny parts!', route: 'sciencetory', added: '2026-11-14', tried: { board: 'sciencetory', themeStart: '⚛️ Quantum' } },   // ⚛️ sc-2b
  { game: 'sciencetory', id: 'particle', icon: '🔬', name: 'Sciencetory Particle', pitch: 'Build protons, smash particles!', route: 'sciencetory', added: '2026-11-14', tried: { board: 'sciencetory', themeStart: '🔬 Particle' } },   // 🔬 sc-2d
  { game: 'sciencetory', id: 'thermo', icon: '🔥', name: 'Sciencetory Thermo', pitch: 'Melt, mix + keep cocoa warm!', route: 'sciencetory', added: '2026-11-16', tried: { board: 'sciencetory', themeStart: '🔥 Thermo' } },   // 🔥 sc-3a
  { game: 'sciencetory', id: 'electro', icon: '⚡', name: 'Sciencetory Electro', pitch: 'Light bulbs, magnets + electromagnets!', route: 'sciencetory', added: '2026-11-16', tried: { board: 'sciencetory', themeStart: '⚡ Electro' } },   // ⚡ sc-3b
  { game: 'sciencetory', id: 'optics', icon: '🌈', name: 'Sciencetory Optics', pitch: 'Rainbows, mirror mazes + magnifiers!', route: 'sciencetory', added: '2026-11-16', tried: { board: 'sciencetory', themeStart: '🌈 Optics' } },   // 🌈 sc-3c
  { game: 'sciencetory', id: 'acoustics', icon: '🔊', name: 'Sciencetory Acoustics', pitch: 'Sound waves, echoes + thunder counting!', route: 'sciencetory', added: '2026-11-17', tried: { board: 'sciencetory', themeStart: '🔊 Acoustics' } },   // 🔊 sc-3d
  { game: 'sciencetory', id: 'geo', icon: '🌍', name: 'Sciencetory Geo', pitch: 'Scratch rocks, read a compass, shake!', route: 'sciencetory', added: '2026-11-17', tried: { board: 'sciencetory', themeStart: '🌍 Geo' } },   // 🌍 sc-4a
  { game: 'sciencetory', id: 'bio', icon: '🧬', name: 'Sciencetory Bio', pitch: 'Bones, heartbeats + hollow tubes!', route: 'sciencetory', added: '2026-11-17', tried: { board: 'sciencetory', themeStart: '🧬 Bio' } },   // 🧬 sc-4b
  { game: 'sciencetory', id: 'cosmic', icon: '🌌', name: 'Sciencetory Cosmic', pitch: 'Moon weight, stars, sundials, planets!', route: 'sciencetory', added: '2026-11-17', tried: { board: 'sciencetory', themeStart: '🌌 Cosmic' } },   // 🌌 sc-4c
  { game: 'sla-brall', id: 'slashot', icon: '🏒', name: 'SlaShot', pitch: 'Table hockey — score goals!', route: 'slabrall', tried: { board: 'sla-brall', themeStart: 'SlaShot ·', feat: [['sla-brall', 'win_slashot']] } },
  { game: 'sla-brall', id: 'slapoof', icon: '🥒', name: 'SlaPoof', pitch: 'Pickleball — mind the kitchen!', route: 'slabrall', tried: { board: 'sla-brall', themeStart: 'SlaPoof ·', feat: [['sla-brall', 'win_slapoof']] } },
  { game: 'sla-brall', id: 'slaball', icon: '🎾', name: 'SlaBall', pitch: 'Tennis: 15, 30, 40, game!', route: 'slabrall', tried: { board: 'sla-brall', themeStart: 'SlaBall ·', feat: [['sla-brall', 'win_slaball']] } },
  { game: 'sla-brall', id: 'slapong', icon: '🏓', name: 'SlaPong', pitch: 'Ping-pong on a table!', route: 'slabrall', tried: { board: 'sla-brall', themeStart: 'SlaPong ·', feat: [['sla-brall', 'win_slapong']] } },
  { game: 'sla-brall', id: 'slabam', icon: '🏸', name: 'SlaBam', pitch: 'Badminton — fast hit, slow drop!', route: 'slabrall', tried: { board: 'sla-brall', themeStart: 'SlaBam ·', feat: [['sla-brall', 'win_slabam']] }, added: '2026-11-10' },
  { game: 'sla-brall', id: 'slawall', icon: '🧱', name: 'SlaWall', pitch: 'Squash room — bounce off ANY wall!', route: 'slabrall', tried: { board: 'sla-brall', themeStart: 'SlaWall ·', feat: [['sla-brall', 'win_slawall']] } },
  { game: 'sla-brall', id: 'cup', icon: '🏆', name: 'Tournament', pitch: 'Win the trophy in a cup!', route: 'slabrall', tried: { feat: [['sla-brall', 'cupMatches'], ['sla-brall', 'cups']] } },
  { game: 'sla-brall', id: 'lhost', icon: '📡', name: 'Host a game', pitch: 'Friends join on their own device!', route: 'slabrall', added: '2026-11-13' },   // 📡 lk-1c
  { game: 'sla-brall', id: 'ljoin', icon: '🔗', name: 'Join friends', pitch: 'Play on your own device!', route: 'slabrall', added: '2026-11-13' },   // 📡 p3a (lk-1b asked)
  { game: 'blasoff', id: 'fours', icon: '⚽', name: 'Soccer 4v4', pitch: 'Small pitch, close camera!', route: 'blasoff', tried: { board: 'blasoff', themeStart: '4v4 ·', feat: [['blasoff', 'win_4v4']] }, added: '2026-11-14' },   // ⚽ bo-1
  { game: 'blasoff', id: 'sevens', icon: '🏟️', name: 'Soccer 7v7', pitch: 'Bigger pitch, more passing!', route: 'blasoff', tried: { board: 'blasoff', themeStart: '7v7 ·', feat: [['blasoff', 'win_7v7']] }, added: '2026-11-14' },   // ⚽ bo-1
  { game: 'blasoff', id: 'elevens', icon: '🌍', name: 'Soccer 11v11', pitch: 'Full pitch, 11 a side!', route: 'blasoff', tried: { board: 'blasoff', themeStart: '11v11 ·', feat: [['blasoff', 'win_11v11']] }, added: '2026-11-14' },   // 🌍 bo-2a
  { game: 'blasoff', id: 'party', icon: '🎉', name: 'Party ball', pitch: 'A wild bomb ball, confetti goals!', route: 'blasoff', tried: { board: 'blasoff', themeStart: 'Party ball ·', feat: [['blasoff', 'win_party']] }, added: '2026-11-14' },   // 🎉 bo-3c
  { game: 'blasoff', id: 'futsal', icon: '🥅', name: 'Futsal 5v5', pitch: 'Fast court soccer, heavy ball!', route: 'blasoff', tried: { board: 'blasoff', themeStart: 'Futsal 5v5 ·', feat: [['blasoff', 'win_5v5']] }, added: '2026-11-14' },   // 🏟️ bo-2b
  { game: 'blasoff', id: 'street', icon: '🏙️', name: 'Street 1v1', pitch: 'Nutmeg = a point, first to 5!', route: 'blasoff', tried: { board: 'blasoff', themeStart: 'Street 1v1 ·', feat: [['blasoff', 'win_1v1']] }, added: '2026-11-14' },   // 🏙️ bo-2b
  { game: 'blasoff', id: 'skills', icon: '🎯', name: 'Skill challenges', pitch: '7 drills, three stars each!', route: 'blasoff', tried: { feat: [['blasoff', 'skills']] }, added: '2026-11-14' },   // 🎯 bo-3a
  { game: 'blasoff', id: 'shootout', icon: '🥅', name: 'Penalty shootout', pitch: 'Kick on the target, dive in goal!', route: 'blasoff', tried: { board: 'blasoff', themeStart: 'Penalty shootout ·', feat: [['blasoff', 'win_pens']] }, added: '2026-11-14' },
  { game: 'blasoff', id: 'battle', icon: '🎤', name: 'Tricks Battle', pitch: 'Tricks on the beat, 3 judges!', route: 'blasoff', tried: { board: 'blasoff', themeStart: 'Tricks Battle ·', feat: [['blasoff', 'win_battle']] }, added: '2026-11-14' },   // 🎤 bo-3b
  { game: 'blasoff', id: 'cup', icon: '🏆', name: 'Knockout Cup', pitch: '8 teams, win or go home!', route: 'blasoff', tried: { feat: [['blasoff', 'cupPlays']] }, added: '2026-11-16' },   // 🏆 r4a / r4c
  { game: 'blasoff', id: 'league', icon: '📊', name: 'League', pitch: 'Play everyone, top the table!', route: 'blasoff', tried: { feat: [['blasoff', 'leaguePlays']] }, added: '2026-11-16' },
  { game: 'blasoff', id: 'family', icon: '👑', name: 'Family cup', pitch: 'Captain your own family team!', route: 'blasoff', tried: { feat: [['blasoff', 'familyPlays']] }, added: '2026-11-16' },
  { game: 'blasoff', id: 'tale', icon: '📜', name: 'Kick Tale', pitch: 'From the jungle to the cloud final!', route: 'blasoff', tried: { feat: [['blasoff', 'taleSteps']] }, added: '2026-11-16' },   // 📜 r4b / r4c
  { game: 'turbo', id: 'ghost', icon: '👻', name: 'Ghost race', pitch: 'Race the family\'s best rides!', route: 'turbo', tried: null },
  { game: 'turbo', id: 'duo', icon: '👥', name: '2-player race', pitch: 'Race a friend, split screen!', route: 'turbo', tried: null },
  { game: 'word-board', id: 'together', icon: '👨‍👩‍👧', name: 'Lettercraft Play together', pitch: 'Word battle with your family!', route: 'wordboard', tried: { feat: [['word-board', 'togetherGames']] } },
  { game: 'number-board', id: 'together', icon: '👨‍👩‍👧', name: 'Algebros Play together', pitch: 'Number battle with your family!', route: 'numberboard', tried: { feat: [['number-board', 'togetherGames']] } },
  { game: 'math-quest', id: 'minute', icon: '⏱️', name: 'Minute Challenge', pitch: '60 seconds — how many sums?', route: 'mathquest', tried: { feat: [['math-quest', 'sprintRounds'], ['math-quest', 'sprintBest']] } },
  { game: 'math-quest', id: 'worden', icon: '🔤', name: 'Math Quest Word Sums', pitch: 'The sum is written in words!', route: 'mathquest', added: '2026-11-15', tried: { board: 'math-quest', theme: ':worden', feat: [['math-quest', 'wordRight']] } },   // ➗ mq-w1
  { game: 'math-quest', id: 'wordth', icon: '🐘', name: 'Math Quest เลขคำไทย', pitch: 'Sums in Thai words — อ่านเป็นคำ!', route: 'mathquest', added: '2026-11-15', tried: { board: 'math-quest', theme: ':wordth', feat: [['math-quest', 'thaiRight']] } },   // ➗ mq-w1
  { game: 'math-quest', id: 'storyen', icon: '📖', name: 'Math Quest Story Problems', pitch: 'Real-life maths stories — 1 to 3 steps!', route: 'mathquest', added: '2026-11-15', tried: { board: 'math-quest', theme: ':storyen' } },   // ➗ mq-w2
  { game: 'math-quest', id: 'storyth', icon: '📜', name: 'Math Quest โจทย์ปัญหา', pitch: 'Story sums in Thai — โจทย์ปัญหา!', route: 'mathquest', added: '2026-11-15', tried: { board: 'math-quest', theme: ':storyth' } },   // ➗ mq-w2
  { game: 'math-quest', id: 'tricken', icon: '🤔', name: 'Math Quest Trick Questions', pitch: 'The quick answer is a trap!', route: 'mathquest', added: '2026-11-15', tried: { board: 'math-quest', theme: ':tricken' } },   // ➗ mq-w3
  { game: 'math-quest', id: 'trickth', icon: '🙃', name: 'Math Quest คำถามหลอก', pitch: 'Thai trick questions — คิดสองรอบ!', route: 'mathquest', added: '2026-11-15', tried: { board: 'math-quest', theme: ':trickth' } },   // ➗ mq-w3
  { game: 'math-quest', id: 'testen', icon: '📝', name: 'Math Quest Test Practice', pitch: 'School-style maths tests, grade 1–12!', route: 'mathquest', added: '2026-11-15', tried: { board: 'math-quest', theme: ':testen' } },   // ➗ mq-t1
  { game: 'math-quest', id: 'testth', icon: '📝', name: 'Math Quest ข้อสอบ', pitch: 'Thai school tests — ข้อสอบ ป.1–ม.6!', route: 'mathquest', added: '2026-11-15', tried: { board: 'math-quest', theme: ':testth' } },   // ➗ mq-t1
  { game: 'math-quest', id: 'sign', icon: '❓', name: 'Math Quest Missing sign', pitch: 'Which sign makes the sum true?', route: 'mathquest', added: '2026-11-16', tried: { board: 'math-quest', theme: ':sign' } },   // ➗ mq-w4
  { game: 'math-quest', id: 'fix', icon: '🔍', name: 'Math Quest Find the mistake', pitch: 'Be a maths detective — spot it, fix it!', route: 'mathquest', added: '2026-11-16', tried: { board: 'math-quest', theme: ':fix' } },   // ➗ mq-w4
  { game: 'math-quest', id: 'clock', icon: '🕐', name: 'Math Quest Clock maths', pitch: 'Read the clock, add the minutes!', route: 'mathquest', added: '2026-11-16', tried: { board: 'math-quest', theme: ':clock' } },   // ➗ mq-w4
  { game: 'math-quest', id: 'listenen', icon: '🎧', name: 'Math Quest Listen', pitch: 'Hear the sum — no numbers on screen!', route: 'mathquest', added: '2026-11-16', tried: { board: 'math-quest', theme: ':listenen' } },   // ➗ mq-w5
  { game: 'math-quest', id: 'listenth', icon: '👂', name: 'Math Quest ฟังโจทย์', pitch: 'Thai sums you hear — ฟังแล้วตอบ!', route: 'mathquest', added: '2026-11-16', tried: { board: 'math-quest', theme: ':listenth' } },   // ➗ mq-w5
  { game: 'double-up', id: 'challenge', icon: '🏔️', name: 'Double Up Challenge', pitch: 'Tiny 3×3 board — reach 1024!', route: 'doubleup', tried: { feat: [['double-up', 'chTile']] } },
  { game: 'memory', id: 'friends', icon: '👥', name: 'Memories with friends', pitch: 'Take turns — most pairs wins!', route: 'memory', tried: { feat: [['memory', 'wins']] } },
  { game: 'memory', id: 'time', icon: '⏱️', name: 'Memories Time attack', pitch: 'Beat the clock — find every pair fast!', route: 'memory', added: '2026-11-15', tried: { board: 'memory', theme: 'Time attack' } },
  { game: 'memory', id: 'steam', icon: '🔗', name: 'Memories STEAM pairs', pitch: 'Match cards that belong together!', route: 'memory', added: '2026-11-16', tried: { board: 'memory', theme: 'STEAM pairs' } },
  { game: 'chess', id: 'duo', icon: '👫', name: 'Chess for 2', pitch: 'Play chess with a friend!', route: 'chess', tried: null },
  { game: 'checkers', id: 'duo', icon: '👫', name: 'Checkers for 2', pitch: 'Play checkers with a friend!', route: 'checkers', tried: null },
  { game: 'pose-party', id: 'classic', icon: '🎯', name: 'Classic', pitch: 'Copy each pose — 3, 2, 1, snap!', route: 'poseparty', tried: { board: 'pose-party' } },
  { game: 'pose-party', id: 'speed', icon: '⏱️', name: 'Speed 60 s', pitch: 'Match fast poses in 60 seconds', route: 'poseparty', tried: { feat: [['pose-party', 'speedBest']] } },
  { game: 'pose-party', id: 'copy', icon: '🪞', name: 'Copy Me', pitch: 'Copy your buddy\'s pose fast!', route: 'poseparty', tried: { feat: [['pose-party', 'copyBest']] } },
  { game: 'pose-party', id: 'group', icon: '🧑‍🤝‍🧑', name: 'Group poses', pitch: 'Make one big shape together!', route: 'poseparty', tried: { feat: [['pose-party', 'groupBest']] } },
  { game: 'pose-party', id: 'dance', icon: '💃', name: 'Dance chain', pitch: 'Pose on the beat!', route: 'poseparty', tried: { feat: [['pose-party', 'danceBest']] } },
  { game: 'pose-party', id: 'statue', icon: '🗿', name: 'Statue Hold', pitch: 'Freeze like a stone statue!', route: 'poseparty', tried: { feat: [['pose-party', 'statueBest']] } },
  { game: 'pose-party', id: 'freeze', icon: '🧊', name: 'Freeze Dance', pitch: 'Dance, then FREEZE!', route: 'poseparty', tried: { feat: [['pose-party', 'freezeBest'], ['pose-party', 'freezeSecs']] } },
  { game: 'pose-party', id: 'mirror', icon: '🪞', name: 'Mirror Twins', pitch: 'Copy your twin like a mirror!', route: 'poseparty', tried: { feat: [['pose-party', 'mirrorBest']] } },
  { game: 'pose-party', id: 'letters', icon: '🔤', name: 'Body Letters', pitch: 'Spell your name with your body!', route: 'poseparty', tried: { feat: [['pose-party', 'lettersMade']] } },
  { game: 'pose-party', id: 'yoga', icon: '🧘', name: 'Yoga & Stretch', pitch: 'Slow stretches — hold them still', route: 'poseparty', tried: null },
  { game: 'imaword', id: 'plus', icon: '☀️', name: 'ImaWord Picture Plus', pitch: '☀️ + 🌸 = SUNFLOWER — clap 2 into 1!', route: 'imaword', added: '2026-11-29', tried: { board: 'imaword' } },   // 🖼️ iw-r3
  { game: 'imaword', id: 'tri', icon: '🧩', name: 'ImaWord Triple Plus', pitch: '3 pictures make 1 word — clap twice!', route: 'imaword', added: '2026-12-04', tried: { board: 'imaword', themeStart: '🧩 Triple Plus' } },   // 🧩 iw-r10b
  { game: 'imaword', id: 'four', icon: '🖼️', name: 'ImaWord 4 Pics 1 Word', pitch: 'One word fits all 4 pictures', route: 'imaword', added: '2026-11-29', tried: { board: 'imaword', themeStart: '🖼️ 4 Pics' } },   // 🖼️ iw-r3
  { game: 'imaword', id: 'six', icon: '🎞️', name: 'ImaWord 6 Pics 1 Word', pitch: '6 pictures, 1 word — some are tricky!', route: 'imaword', added: '2026-12-04', tried: { board: 'imaword', themeStart: '🎞️ 6 Pics' } },   // 🎞️ iw-r9b
  { game: 'imaword', id: 'sound', icon: '🔊', name: 'ImaWord Sound Alike', pitch: '🥧 + 🐀 sounds like PIRATE!', route: 'imaword', added: '2026-11-29', tried: { board: 'imaword', themeStart: '🔊 Sound Alike' } },   // 🖼️ iw-r3
  { game: 'imaword', id: 'chain', icon: '🔗', name: 'ImaWord Word Chain', pitch: 'The 2nd picture starts the next word', route: 'imaword', added: '2026-11-29', tried: { board: 'imaword', themeStart: '🔗 Word Chain', feat: [['imaword', 'chain']] } },   // 🖼️ iw-r3
  { game: 'imaword', id: 'lab', icon: '✏️', name: 'ImaWord Inventor Lab', pitch: 'Invent a word — the family votes ⭐', route: 'imaword', added: '2026-11-29', tried: { feat: [['imaword', 'inventions']] } },   // 🖼️ iw-r3
  { game: 'imaword', id: 'daily', icon: '🌟', name: 'Daily ImaWord', pitch: 'One word a day for the whole family', route: 'imaword', added: '2026-11-29', tried: { feat: [['imaword', 'daily']] } },   // 🖼️ iw-r3
  { game: 'imaword', id: 'duel', icon: '👥', name: 'ImaWord 1 v 1', pitch: 'Take turns or race on one device — steal a missed word!', route: 'imaword', added: '2026-12-04', tried: { feat: [['imaword', 'duels']] } },   // 👥 iw-r12
  { game: 'imaword', id: 'sprint', icon: '⏱️', name: 'ImaWord One-minute sprint', pitch: 'Most hard pictures in 60 seconds. Alone, or 2 to 4 on own phones!', route: 'imaword', added: '2026-12-25', tried: { board: 'imaword', themeStart: '⏱️ Sprint' } },   // ⏱️ iw-sp1
  { game: 'spellspin', id: 'journey', icon: '🗺️', name: 'SpellSpin Journey', pitch: 'Stop after stop — the lands bloom!', route: 'spellspin', added: '2026-11-29', tried: { board: 'spellspin', themeStart: 'Journey' } },   // 🌀 ss-r2
  { game: 'spellspin', id: 'free', icon: '🌀', name: 'SpellSpin Free Spin', pitch: 'A fresh letter wheel every time', route: 'spellspin', added: '2026-11-29', tried: { board: 'spellspin' } },   // 🌀 ss-r2
  { game: 'spellspin', id: 'daily', icon: '🌟', name: 'Daily Spell', pitch: 'One spell a day for the whole family', route: 'spellspin', added: '2026-11-29', tried: { board: 'spellspin', themeStart: '🌟 Daily' } },   // 🌀 ss-r2
  { game: 'spellspin', id: 'storm', icon: '⚡', name: 'SpellSpin Spell Storm', pitch: 'Beat the clock — every real word scores!', route: 'spellspin', added: '2026-12-04', tried: { board: 'spellspin', themeStart: '⚡ Storm' } },   // 🌀 ss-r3d
  { game: 'spellspin', id: 'race', icon: '🏁', name: 'SpellSpin Word Race', pitch: 'Same letters, one minute, the most words wins', route: 'spellspin', added: '2026-12-25', tried: { board: 'spellspin', themeStart: '🏁 Race' } },   // 🌀 ss-r5
  { game: 'spellspin', id: 'set', icon: '✏️', name: 'SpellSpin Set a Spell', pitch: 'Hide a word — the family spells it', route: 'spellspin', added: '2026-11-29', tried: { board: 'spellspin', themeStart: '✏️ Set' } },   // 🌀 ss-r2
  { game: 'paintpult', id: 'classic', icon: '🎯', name: 'Paintpult Classic', pitch: 'Splat the hidden fort — one throw a turn', route: 'paintpult', added: '2026-11-29', tried: { board: 'paintpult', themeStart: '🎯 Classic' } },   // 🏝️ pp-r1
  { game: 'paintpult', id: 'salvo', icon: '💥', name: 'Paintpult Salvo', pitch: 'Throws a turn = your pieces left', route: 'paintpult', added: '2026-11-29', tried: { board: 'paintpult', themeStart: '💥 Salvo' } },   // 🏝️ pp-r1
  { game: 'paintpult', id: 'aim', icon: '🏹', name: 'Paintpult Catapult Aim', pitch: 'Pull back + let go — mind the wind', route: 'paintpult', added: '2026-12-04', tried: { board: 'paintpult', themeStart: '🏹 Aim' } },   // 🏝️ pp-r3a
  { game: 'paintpult', id: 'terrain', icon: '🗺️', name: 'Paintpult Terrain', pitch: 'Boats on water, forts on land', route: 'paintpult', added: '2026-11-29', tried: { board: 'paintpult', themeStart: '🗺️ Terrain' } },   // 🏝️ pp-r1
  { game: 'paintpult', id: 'power', icon: '🎇', name: 'Paintpult Power Balls', pitch: '3 splats in a row = a power ball', route: 'paintpult', added: '2026-11-29', tried: { board: 'paintpult', themeStart: '🎇 Power' } },   // 🏝️ pp-r1
  { game: 'paintpult', id: 'puzzle', icon: '🧩', name: 'Paint Puzzles', pitch: 'The numbers show where pieces hide', route: 'paintpult', added: '2026-11-29', tried: { board: 'paintpult', themeStart: '🧩 Puzzle' } },   // 🏝️ pp-r1
  { game: 'paintpult', id: 'daily', icon: '🌟', name: 'Daily Paint Puzzle', pitch: 'One puzzle a day for the family', route: 'paintpult', added: '2026-11-29', tried: { board: 'paintpult', themeStart: '🌟 Daily' } },   // 🏝️ pp-r1
  { game: 'paintpult', id: 'book', icon: '📖', name: 'Paint Puzzle Book', pitch: '72 puzzles — one trick at a time', route: 'paintpult', added: '2026-12-04', tried: { board: 'paintpult', themeStart: '📖 Book' } },   // 🏝️ pp-r3b
  { game: 'paintpult', id: 'ffa', icon: '👥', name: 'Paintpult Free-for-All', pitch: '3–4 islands — last one standing!', route: 'paintpult', added: '2026-11-29', tried: { board: 'paintpult', themeStart: '👥 FFA' } },   // 🏝️ pp-r1
  { game: 'paintpult', id: 'train', icon: '🚂', name: 'Paintpult Train Tagger', pitch: 'Lead the train — paint the most carriages', route: 'paintpult', added: '2026-12-11', tried: { board: 'paintpult', themeStart: '🚂 Train' } },   // 🏝️ pp-r4c
  { game: 'paintpult', id: 'thief', icon: '🕵️', name: 'Paintpult Thief Catcher', pitch: 'Follow the clues — paint sneaky Smudge', route: 'paintpult', added: '2026-12-11', tried: { board: 'paintpult', themeStart: '🕵️ Thief' } },   // 🏝️ pp-r4c
  { game: 'globearth', id: 'daily', icon: '🌟', name: 'Globearth Daily place', pitch: 'One mystery place a day for the family', route: 'globearth', added: '2026-12-24', tried: { board: 'globearth', themeStart: '🌟 Daily place' } },   // 🌋 ge-r14
  { game: 'globearth', id: 'quest', icon: '📖', name: 'Globearth Quests', pitch: '35 stories with Zirky the crystal', route: 'globearth', added: '2026-12-24', tried: { board: 'globearth', themeStart: 'quest' } },   // 🌋 ge-r14
  { game: 'globearth', id: 'trip', icon: '🛂', name: 'Globearth Passport Trip', pitch: 'Fly to friends, collect flag stamps', route: 'globearth', added: '2027-01-02', tried: { board: 'globearth', themeStart: 'trip' } },   // 🌋 ge-trip1
  { game: 'globearth', id: 'river', icon: '💧', name: 'Globearth Raindrop', pitch: 'Ride a raindrop from the snow to the sea', route: 'globearth', added: '2026-12-24', tried: { board: 'globearth', themeStart: 'river' } },   // 🌋 ge-r14
  { game: 'globearth', id: 'lab', icon: '🧪', name: 'Globearth Land Table', pitch: 'Push the plates and make mountains', route: 'globearth', added: '2026-12-24', tried: { board: 'globearth', themeStart: 'lab' } },   // 🌋 ge-r14
  { game: 'globearth', id: 'biome', icon: '🌿', name: 'Globearth Biome Lab', pitch: 'Slide heat and rain, watch nature grow', route: 'globearth', added: '2026-12-24', tried: { board: 'globearth', themeStart: 'biome' } },   // 🌋 ge-r14
  { game: 'globearth', id: 'year', icon: '🌬️', name: 'Globearth Wind and Sky', pitch: 'Lean the Earth and turn the wind', route: 'globearth', added: '2026-12-24', tried: { board: 'globearth', themeStart: 'year' } },   // 🌋 ge-r14
  { game: 'globearth', id: 'worlds', icon: '🪐', name: 'Globearth Other Worlds', pitch: 'Moon, Mars and a planet of your own', route: 'globearth', added: '2026-12-24', tried: { board: 'globearth', themeStart: 'worlds' } },   // 🌋 ge-r14
  { game: 'globearth', id: 'thai', icon: '🐘', name: 'Globearth Thailand', pitch: 'Fly over real mountains and rivers', route: 'globearth', added: '2026-12-24', tried: { board: 'globearth', themeStart: 'thai' } },   // 🌋 ge-r14
  { game: 'globearth', id: 'explore', icon: '🧭', name: 'Globearth Explore', pitch: 'Visit 84 real places, collect stamps', route: 'globearth', added: '2026-12-24', tried: { board: 'globearth', themeStart: 'explore' } },   // 🌋 ge-r14
  { game: 'globearth', id: 'spotter', icon: '🔍', name: 'Globearth Spotter', pitch: 'Find a real island, desert or volcano', route: 'globearth', added: '2026-12-24', tried: { board: 'globearth', themeStart: 'spotter' } },   // 🌋 ge-r14
  { game: 'globearth', id: 'hunt', icon: '🏆', name: 'Globearth Extreme Hunt', pitch: 'Find the highest, deepest and driest', route: 'globearth', added: '2026-12-24', tried: { board: 'globearth', themeStart: 'hunt' } },   // 🌋 ge-r14
  { game: 'globearth', id: 'race', icon: '🏁', name: 'Globearth Race', pitch: 'Two players, first to 3 flags wins', route: 'globearth', added: '2026-12-25', tried: { board: 'globearth', themeStart: 'race' } },   // 🌋 ge-race1
  { game: 'numbrew', id: 'classic', icon: '☕', name: 'Numbrew 24 Classic', pitch: 'Mix four brews into one perfect 24', route: 'numbrew', added: '2026-12-23', tried: { board: 'numbrew', themeStart: 'Classic' } },   // 🧪 nb-r1
  { game: 'numbrew', id: 'surprise', icon: '🎲', name: 'Numbrew 24 Surprise order', pitch: 'The bell rings a new number to brew', route: 'numbrew', added: '2026-12-23', tried: { board: 'numbrew', themeStart: 'Surprise' } },   // 🧪 nb-r1
  { game: 'numbrew', id: 'daily', icon: '☀️', name: "Numbrew 24 Today's special", pitch: 'One order a day for the whole family', route: 'numbrew', added: '2026-12-23', tried: { board: 'numbrew', themeStart: '☕ Today' } },   // 🧪 nb-r1
  { game: 'numbrew', id: 'trav', icon: '🍹', name: 'Numbrew 24 Mocktail menu', pitch: 'Brew 24, then climb to bigger numbers', route: 'numbrew', added: '2026-12-23', tried: { board: 'numbrew', themeStart: 'Mocktail' } },   // 🧪 nb-r1
  { game: 'numbrew', id: 'sprint', icon: '⏱️', name: 'Numbrew 24 Morning rush', pitch: 'How many 24s before the bell?', route: 'numbrew', added: '2026-12-23', tried: { board: 'numbrew', themeStart: 'Morning' } },   // 🧪 nb-r1
  { game: 'numbrew', id: 'rush', icon: '🛎️', name: 'Numbrew 24 Café rush', pitch: 'Pass the phone, pass the order, tip up', route: 'numbrew', added: '2026-12-23', tried: { board: 'numbrew', themeStart: 'Café' } },   // 🧪 nb-r1
  { game: 'gridrone', id: 'scout', icon: '🛸', name: 'Gridrone Scout Mission', pitch: 'Spot the movers, radio their spots to HQ', route: 'gridrone', tried: { feat: [['gridrone', 'callsRight']] } },   // 🛸 gd-r3a
  { game: 'gridrone', id: 'trail', icon: '🗺️', name: 'Gridrone Treasure Trail', pitch: "Follow Mira's notes to her old chest", route: 'gridrone', added: '2026-12-11', tried: { board: 'gridrone', themeStart: '🗺️' } },   // 🛸 gd-r3a
  { game: 'gridrone', id: 'chain', icon: '🔗', name: 'Gridrone Chain Hunt', pitch: 'Beat a game to crack each sealed note', route: 'gridrone', added: '2026-12-11', tried: { board: 'gridrone', themeStart: '🔗' } },   // 🛸 gd-r3a
  { game: 'gridrone', id: 'expedition', icon: '🧭', name: 'Gridrone Expedition', pitch: "Radio Mira's places — your scout rows there, you flag the orders", route: 'gridrone', added: '2026-12-11', tried: { board: 'gridrone', themeStart: '🧭' } },   // 🛸 gd-r3b1
  { game: 'gridrone', id: 'voyage', icon: '⛵', name: 'Gridrone Round the World', pitch: "Sail Mira's young voyage: 7 ports, 7 lamps, one big chest", route: 'gridrone', added: '2026-12-24', tried: { board: 'gridrone', themeStart: '⛵' } },   // 🛸 gd-r9e
  { game: 'gopalm', id: 'classic', icon: '⚫', name: 'GOpalm Classic Go', pitch: 'Real Go — surround land to win', route: 'gopalm', tried: { board: 'gopalm' } },   // ⚫⚪ gp-r3
  { game: 'gopalm', id: 'capture', icon: '🎯', name: 'GOpalm Capture Go', pitch: 'First to palm the stones wins!', route: 'gopalm', tried: null },   // ⚫⚪ gp-r3 (the ModesTried ledger)
  { game: 'gopalm', id: 'hidden', icon: '🫣', name: 'GOpalm Hidden Stone', pitch: 'Hide stones only you can see — ta-da!', route: 'gopalm', added: '2026-11-29', tried: { feat: [['gopalm', 'hiddenGames']] } },   // ⚫⚪ gp-r3 🎩
  { game: 'gopalm', id: 'cards', icon: '🃏', name: 'GOpalm Trick Cards', pitch: 'Dove · Double · Shield · Smoke tricks!', route: 'gopalm', added: '2026-11-29', tried: { feat: [['gopalm', 'cardGames']] } },   // ⚫⚪ gp-r3 🎩
  { game: 'gopalm', id: 'pair', icon: '👨‍👩‍👧', name: 'GOpalm Pair Go', pitch: '2 v 2 — family team-mates take turns!', route: 'gopalm', added: '2026-12-04', tried: { feat: [['gopalm', 'pairGames']] } },   // ⚫⚪ gp-r4 👨‍👩‍👧
  { game: 'gopalm', id: 'blitz', icon: '⏱️', name: 'GOpalm Blitz', pitch: 'Go on the clock — don\'t run out!', route: 'gopalm', added: '2026-12-04', tried: { feat: [['gopalm', 'blitzGames']] } },   // ⚫⚪ gp-r6 ⏱️
  { game: 'gopalm', id: 'tricks', icon: '🧩', name: 'GOpalm Magic Tricks', pitch: 'Go puzzles — take · save · two eyes!', route: 'gopalm', added: '2026-12-04', tried: { feat: [['gopalm', 'trickGames']] } },   // ⚫⚪ gp-r5 🧩
  { game: 'crackaword', id: 'classic', icon: '🔐', name: 'Crackaword Classic Crack', pitch: '5 letters · 6 tries · real rules', route: 'crackaword', added: '2026-11-29', tried: { board: 'crackaword', themeStart: '🔐 Classic Crack' } },   // 🔐 cw-r3c
  { game: 'crackaword', id: 'any', icon: '📏', name: 'Crackaword Any Size', pitch: '3 to 7 letters · tries by level', route: 'crackaword', added: '2026-11-29', tried: { board: 'crackaword', themeStart: '📏 Any Size' } },   // 🔐 cw-r3c
  { game: 'crackaword', id: 'corner', icon: '🏦', name: 'Crackaword Corner Bank', pitch: '3 doors · catch Lockjaw!', route: 'crackaword', added: '2026-12-04', tried: { board: 'crackaword', themeStart: '🏦 Corner Bank' } },   // 🔐 cw-r3c
  { game: 'crackaword', id: 'grand', icon: '🏛️', name: 'Crackaword Grand Vault', pitch: '5 doors · harder each 2', route: 'crackaword', added: '2026-12-04', tried: { board: 'crackaword', themeStart: '🏛️ Grand Vault' } },   // 🔐 cw-r3c
  { game: 'crackaword', id: 'endless', icon: '♾️', name: 'Crackaword Endless Chase', pitch: 'Chase until a door beats you', route: 'crackaword', added: '2026-12-04', tried: { board: 'crackaword', themeStart: '♾️ Endless Chase' } },   // 🔐 cw-r3c
  { game: 'crackaword', id: 'double', icon: '🗝️', name: 'Crackaword Double Vault', pitch: '2 words · 1 keypad · ⚡ Hard+', route: 'crackaword', added: '2026-12-04', tried: { board: 'crackaword', themeStart: '🗝️ Double Vault' } },   // 🔐 cw-r3c
  { game: 'crackaword', id: 'rush', icon: '⚡', name: 'Crackaword Vault Rush', pitch: 'Most vaults in 3 minutes', route: 'crackaword', added: '2026-12-04', tried: { board: 'crackaword', themeStart: '⚡ Vault Rush' } },   // 🔐 cw-r3c
  { game: 'crackaword', id: 'daily', icon: '🌟', name: 'Daily Vault', pitch: 'One word a day · share the grid', route: 'crackaword', added: '2026-12-04', tried: { board: 'crackaword', themeStart: '🌟 Daily Vault' } },   // 🔐 cw-r3c
  { game: 'closecret', id: 'daily', icon: '🌟', name: 'Daily Secret', pitch: 'ONE secret word a day for the family', route: 'closecret', added: '2026-12-04', tried: { board: 'closecret', themeStart: '🌟 Daily Secret' } },   // 🌡️ cc-r5
  { game: 'closecret', id: 'hide', icon: '🕵️', name: 'Closecret Hide a Secret', pitch: 'Hide a word · pass the phone · they hunt', route: 'closecret', added: '2026-12-04', tried: { feat: [['closecret', 'hid']] } },   // 🌡️ cc-r6
  { game: 'closecret', id: 'swap', icon: '📱', name: 'Closecret Secret Swap', pitch: 'Own phones · hunt each other\'s hidden words', route: 'closecret', added: '2026-12-25', tried: { board: 'closecret', themeStart: '📱 Secret Swap' } },   // 🌡️ cc-sw1
  { game: 'closecret', id: 'speed', icon: '⚡', name: 'Closecret Fewest Guesses', pitch: 'Find the secret in as few words as you can', route: 'closecret', added: '2026-12-04', tried: { board: 'closecret', themeStart: '⚡ Fewest Guesses' } },   // 🌡️ cc-r5
  { game: 'crackaword', id: 'setcode', icon: '👥', name: 'Crackaword Set a Code', pitch: 'Hide a word · the family cracks it', route: 'crackaword', added: '2026-12-04', tried: { board: 'crackaword', themeStart: '👥 Set a Code' } },   // 🔐 cw-r3c
  { game: 'crackaword', id: 'swap', icon: '📱', name: 'Crackaword Secret Swap', pitch: 'Own phones · crack each other\'s words', route: 'crackaword', added: '2026-12-25', tried: { board: 'crackaword', themeStart: '📱 Secret Swap' } },   // 🔐 cw-link1
  { game: 'flingdom', id: 'dthrow', icon: '🌟', name: 'Flingdom Daily throw', pitch: 'One throw a day builds the family bridge', route: 'flingdom', added: '2026-12-25', tried: { feat: [['flingdom', 'dthrow']] } },   // 🌟 fl-d1
  { game: 'flingdom', id: 'dend', icon: '🎯', name: 'Flingdom Daily end', pitch: 'Three arrows a day in one family target', route: 'flingdom', added: '2026-12-25', tried: { feat: [['flingdom', 'dend']] } },   // 🌟 fl-d1
  { game: 'flingdom', id: 'javelin', icon: '🗡️', name: 'Flingdom Javelin', pitch: 'Run, plant and launch the javelin', route: 'flingdom', added: '2026-12-04', tried: { board: 'flingdom', themeStart: '🗡️ Javelin' } },   // 🎯 fl-c3a
  { game: 'flingdom', id: 'shot', icon: '⚫', name: 'Flingdom Shot Put', pitch: 'Glide and push the heavy shot', route: 'flingdom', added: '2026-12-05', tried: { board: 'flingdom', themeStart: '⚫ Shot put' } },   // 🎯 fl-c3a
  { game: 'flingdom', id: 'hammer', icon: '🔨', name: 'Flingdom Hammer', pitch: 'Spin, spin, spin — let go on time', route: 'flingdom', added: '2026-12-05', tried: { board: 'flingdom', themeStart: '🔨 Hammer' } },   // 🎯 fl-c3a
  { game: 'flingdom', id: 'discus', icon: '🥏', name: 'Flingdom Discus', pitch: 'Turn and fling the flying disc', route: 'flingdom', added: '2026-12-05', tried: { board: 'flingdom', themeStart: '🥏 Discus' } },   // 🎯 fl-c3a
  { game: 'flingdom', id: 'target', icon: '🎯', name: 'Flingbow Target', pitch: 'Draw, aim and hit the gold', route: 'flingdom', added: '2026-12-05', tried: { board: 'flingbow', themeStart: '🎯 Target' } },   // 🏹 fl-c3b
  { game: 'flingdom', id: 'homing', icon: '🧭', name: 'Flingbow Homing', pitch: 'Steer your arrow through sky rings', route: 'flingdom', added: '2026-12-05', tried: { board: 'flingbow', themeStart: '🧭 Homing' } },   // 🏹 fl-c4a
  { game: 'flingdom', id: 'kyudo', icon: '🎌', name: 'Flingbow Kyudo', pitch: 'Eight calm steps, four arrows at 28 m', route: 'flingdom', added: '2026-12-05', tried: { board: 'flingbow', themeStart: '🎌 Kyudo' } },   // 🎌 fl-c4b
  { game: 'flingdom', id: 'mounted', icon: '🐎', name: 'Flingbow Ride Range', pitch: 'Shoot from a galloping pony', route: 'flingdom', added: '2026-12-07', tried: { board: 'flingbow', themeStart: '🐎 Ride Range' } },   // 🐎 fl-c4c
  { game: 'flingdom', id: 'siegelab', icon: '🧪', name: 'Siege Lab', pitch: 'Tune the machine, guess, then launch!', route: 'flingdom', added: '2026-12-07', tried: { board: 'flingsiege', themeStart: '🧪 Siege Lab' } },   // 🏰 fl-s1b
  { game: 'flingdom', id: 'holdwall', icon: '🛡️', name: 'Hold the Wall', pitch: 'Stop the towers before they reach you', route: 'flingdom', added: '2026-12-23', tried: { board: 'flingsiege', themeStart: '🛡️ Hold the Wall' } },   // 🛡️ fl-s3a
  { game: 'flingdom', id: 'takewall', icon: '⚔️', name: 'Take the Wall', pitch: 'Share your robots and bring back the flags', route: 'flingdom', added: '2026-12-24', tried: { board: 'flingsiege', themeStart: '⚔️ Take the Wall' } },   // ⚔️ fl-s4a
  { game: 'flingdom', id: 'four', icon: '🏅', name: 'Flingdom Fling Four', pitch: 'All 4 throws, one points total', route: 'flingdom', added: '2026-12-05', tried: { board: 'flingdom', themeStart: '🏅 Fling Four' } },   // 🎯 fl-c3a
];

/* ============ 📏 MODE_GROUPS_ (from Code.gs) ============ */
// 🗂️ mg-1 Mode groups — the same boxes (and order) as each game's start page. A mode not listed here has no group (2-mode games stay flat).
const MODE_GROUPS_ = {
  'globearth': [{k: 'daily', icon: '🌟', en: 'Every day', th: 'ทุกวัน', modes: ['daily']}, {k: 'make', icon: '🧪', en: 'Make and move', th: 'ลงมือทำ', modes: ['river', 'lab', 'biome', 'year', 'worlds']}, {k: 'find', icon: '🧭', en: 'Find places', th: 'ค้นหา', modes: ['trip', 'thai', 'explore', 'spotter', 'hunt']}, {k: 'story', icon: '📖', en: 'Quests', th: 'ภารกิจ', modes: ['quest']}, {k: 'two', icon: '🏁', en: 'For two', th: 'เล่นสองคน', modes: ['race']}],   // 🌋 ge-r14 + ge-race1
  'numbrew': [{k: 'solo', icon: '☕', en: 'Orders', th: 'ออเดอร์', modes: ['classic', 'surprise', 'daily']}, {k: 'menu', icon: '🍹', en: 'Mocktails', th: 'เมนู', modes: ['trav']}, {k: 'rush', icon: '⏱️', en: 'Rush', th: 'เร่งด่วน', modes: ['sprint', 'rush']}],   // 🧪 nb-r1
  'gridrone': [{k: 'scout', icon: '🧭', en: 'Scout', th: 'สำรวจ', modes: ['scout']}, {k: 'treasure', icon: '🗺️', en: 'Treasure', th: 'ล่าสมบัติ', modes: ['trail', 'chain']}, {k: 'logbook', icon: '📔', en: 'Logbook', th: 'สมุดบันทึก', modes: ['expedition', 'voyage']}],   // 🛸 gd-r3a · gd-r3b1 📔
  'memory': [{k: 'match', icon: '🃏', en: 'Match', th: 'จับคู่', modes: ['friends', 'steam']}, {k: 'race', icon: '⏱️', en: 'Race', th: 'แข่งเวลา', modes: ['time']}],   // 🗂️ mm-5
  'math-quest': [{k: 'numbers', icon: '🔢', en: 'Numbers', th: 'ตัวเลข', modes: ['classic', 'minute', 'sign', 'fix', 'clock']}, {k: 'english', icon: '🔤', en: 'English', th: 'ภาษาอังกฤษ', modes: ['worden', 'storyen', 'tricken', 'testen', 'listenen']}, {k: 'thai', icon: '🐘', en: 'Thai', th: 'ภาษาไทย', modes: ['wordth', 'storyth', 'trickth', 'testth', 'listenth']}],   // ➗ mq-t1 📝   // ➗ mq-w1
  'sciencetory': [{k: 'matter', icon: '⚗️', en: 'Matter', th: 'สสาร', modes: ['chem', 'quantum', 'particle']}, {k: 'forces', icon: '⚙️', en: 'Forces & Energy', th: 'แรงและพลังงาน', modes: ['mechanic', 'thermo', 'electro']}, {k: 'waves', icon: '🌈', en: 'Waves & Space', th: 'คลื่นและอวกาศ', modes: ['optics', 'acoustics', 'cosmic']}, {k: 'earth', icon: '🌍', en: 'Earth & Life', th: 'โลกและชีวิต', modes: ['geo', 'bio']}],   // 🔬 sc-2b (same boxes as the page)
  'pokadif': [{k: 'spot', icon: '🖼️', en: 'Spot', th: 'จับผิดภาพ', modes: ['spot', 'blink']}, {k: 'odd', icon: '🎯', en: 'Odd One Out', th: 'หาตัวที่ต่าง', modes: ['odd']}, {k: 'endless', icon: '⏱️', en: 'Arcade', th: 'อาร์เคด', modes: ['arcade']}, {k: 'stories', icon: '📖', en: 'Stories', th: 'นักสืบผจญภัย', modes: ['detective']}, {k: 'friends', icon: '👥', en: 'With friends', th: 'เล่นกับเพื่อน', modes: ['race']}],   // 🔍 pk-2a + pk-2b + pk-3a + pk-7b 👥
  'geoscout': [{k: 'numbers', icon: '🧮', en: 'Number play', th: 'เล่นกับตัวเลข', modes: ['scale', 'count', 'tens', 'next']}, {k: 'shapes', icon: '🔷', en: 'Shapes + parts', th: 'รูปทรง · เศษส่วน', modes: ['shape', 'frac', 'wobble']}, {k: 'friends', icon: '⚔️', en: 'With friends', th: 'เล่นกับเพื่อน', modes: ['battle']}, {k: 'story', icon: '📖', en: 'Story', th: 'เนื้อเรื่อง', modes: ['journey']}],   // 🗂️ p3a (F5)
  'artifactory': [{k: 'hall', icon: '⚙️', en: 'Machine Hall', th: 'โรงเครื่องจักร', modes: ['lathe', 'planer', 'weld', 'forge', 'pottery', 'sew', 'light', 'finish']}, {k: 'hand', icon: '🪵', en: 'HandCraft Room', th: 'ห้องงานฝีมือ', modes: ['whittle', 'stone', 'print', 'lab', 'nature']}],   // 🗂️ p3a: the page's own areas
  'wisdeck': [{k: 'quiz', icon: '🧠', en: 'Quiz games', th: 'เกมตอบคำถาม', modes: ['quiz', 'buzz', 'daily']}, {k: 'num', icon: '🔢', en: 'Number games', th: 'เกมตัวเลข', modes: ['count', 'jack']}, {k: 'learn', icon: '📚', en: 'Learn + store', th: 'อ่าน · เรียน · เก็บการ์ด', modes: ['learn']}],
  'snakeast': [{k: 'arcade', icon: '🐍', en: 'Arcade', th: 'อาร์เคด', modes: ['feast', 'endless', 'gate']}, {k: 'land', icon: '🏰', en: 'Land battle', th: 'ยึดพื้นที่', modes: ['castle']}, {k: 'story', icon: '📜', en: 'Story', th: 'เนื้อเรื่อง', modes: ['tale']}],
  'soul-bopper': [{k: 'battle', icon: '⚔️', en: 'Battle', th: 'ต่อสู้', modes: ['battle', 'hold']}, {k: 'party', icon: '💩', en: 'Party', th: 'ปาร์ตี้', modes: ['classic']}, {k: 'story', icon: '🗺️', en: 'Story', th: 'ผจญภัย', modes: ['stage']}],
  'polyplot': [{k: 'boxes', icon: '⬜', en: 'Boxes', th: 'ปิดกล่อง', modes: ['classic', 'hunt']}, {k: 'fort', icon: '🏰', en: 'Fortiplot', th: 'สร้างป้อม', modes: ['fort', 'coop']}],
  'alignext': [{k: 'drop', icon: '🔴', en: 'Drop', th: 'หยอดเหรียญ', modes: ['drop']}, {k: 'omni', icon: '❌⭕', en: 'Omnifile', th: 'วางได้ทุกช่อง', modes: ['omni', 'stack']}],
  'beat-corner': [{k: 'songs', icon: '🎤', en: 'Songs', th: 'เพลง', modes: ['corner']}, {k: 'inst', icon: '🎹', en: 'Instruments', th: 'เครื่องดนตรี', modes: ['piano', 'drums']}, {k: 'together', icon: '🎸', en: 'Together', th: 'เล่นด้วยกัน', modes: ['band']}, {k: 'make', icon: '✏️', en: 'Make', th: 'แต่งเพลง', modes: ['maker']}],
  'eyes-brain': [{k: 'remember', icon: '🔢', en: 'Ways to remember', th: 'วิธีจำ', modes: ['classic', 'backwards', 'colour', 'letters', 'listen', 'word', 'shapes']}, {k: 'challenge', icon: '🏔️', en: 'Challenge', th: 'ท้าทาย', modes: ['challenge', 'daily']}, {k: 'party', icon: '👥', en: 'Party', th: 'เล่นกันหลายคน', modes: ['chain']}],
  'pyraspike': [{k: 'spike', icon: '🏐', en: 'PyraSpike', th: 'วอลเลย์บอล', modes: ['beach', 'small', 'full']}, {k: 'strike', icon: '🦶', en: 'PyraStrike', th: 'ตะกร้อ', modes: ['strikesolo', 'strikeduo', 'strikeregu', 'hoop']}, {k: 'spark', icon: '⚡', en: 'PyraSpark', th: 'บอลข้ามโต๊ะ', modes: ['sparksolo', 'sparkduo', 'party']}, {k: 'train', icon: '🎯', en: 'Training + Cups', th: 'ฝึกซ้อม + ถ้วย', modes: ['zonehits', 'combo', 'rallyrun', 'juggle', 'cups']}],   // 🔥 pd-3a
  'sla-brall': [{k: 'sports', icon: '🏓', en: 'Sports', th: 'กีฬา', modes: ['slashot', 'slapoof', 'slaball', 'slapong', 'slabam', 'slawall']}, {k: 'cup', icon: '🏆', en: 'Cup', th: 'ทัวร์นาเมนต์', modes: ['cup']}, {k: 'link', icon: '📡', en: 'Own devices', th: 'เล่นหลายเครื่อง', modes: ['lhost', 'ljoin']}],   // 📡 p3a: lk-1b's 🔗 Join friends
  'blasoff': [{k: 'match', icon: '⚽', en: 'Matches', th: 'แข่งฟุตบอล', modes: ['fours', 'sevens', 'elevens', 'party']}, {k: 'small', icon: '🏙️', en: 'Futsal + Street', th: 'ฟุตซอล · สตรีท', modes: ['futsal', 'street', 'battle']}, {k: 'skill', icon: '🎯', en: 'Penalties + skills', th: 'จุดโทษ · ทักษะ', modes: ['skills', 'shootout']}, {k: 'cup', icon: '🏆', en: 'Cups + story', th: 'ถ้วย · เนื้อเรื่อง', modes: ['cup', 'league', 'family', 'tale']}],   // ⚽ bo-1 · 🌍 bo-2a · 🏙️ bo-2b · 🏆 r4c
  'brawl-buddies': [{k: 'battle', icon: '🥊', en: 'Battle', th: 'ต่อสู้', modes: ['battle']}, {k: 'adv', icon: '🗺️', en: 'Brawenture', th: 'ผจญภัย', modes: ['brawenture']}],
  'georead': [{k: 'sounds', icon: '🔊', en: 'Sounds', th: 'เสียง', modes: ['phonics', 'rhyme', 'say']}, {k: 'words', icon: '🧱', en: 'Words', th: 'คำ', modes: ['build', 'sight', 'case', 'trace']}, {k: 'reading', icon: '📖', en: 'Reading', th: 'อ่าน', modes: ['story', 'types']}, {k: 'journey', icon: '🗺️', en: 'Journey', th: 'ผจญภัย', modes: ['journey']}],
  'pose-party': [{k: 'pose', icon: '🎯', en: 'Pose', th: 'ท่าโพส', modes: ['classic', 'speed', 'copy']}, {k: 'move', icon: '💃', en: 'Move', th: 'ขยับตัว', modes: ['dance', 'statue', 'freeze']}, {k: 'together', icon: '🧑‍🤝‍🧑', en: 'Together', th: 'เล่นด้วยกัน', modes: ['group', 'mirror', 'letters']}, {k: 'calm', icon: '🧘', en: 'Calm', th: 'ยืดเหยียด', modes: ['yoga']}],
  'imaword': [{k: 'classic', icon: '🧩', en: 'Classic', th: 'คลาสสิก', modes: ['plus', 'tri', 'four', 'six']}, {k: 'play', icon: '🔤', en: 'Word play', th: 'เล่นคำ', modes: ['sound', 'chain']}, {k: 'make', icon: '✏️', en: 'Make', th: 'ประดิษฐ์', modes: ['lab']}, {k: 'daily', icon: '🌟', en: 'Daily', th: 'รายวัน', modes: ['daily']}, {k: 'duo', icon: '👥', en: 'Play together', th: 'เล่นด้วยกัน', modes: ['duel', 'sprint']}],   // 🖼️ iw-r3 · 👥 iw-r12
  'spellspin': [{k: 'classic', icon: '🌀', en: 'Classic', th: 'คลาสสิก', modes: ['journey', 'free']}, {k: 'daily', icon: '🌟', en: 'Daily', th: 'ประจำวัน', modes: ['daily']}, {k: 'speed', icon: '⚡', en: 'Speed', th: 'ความเร็ว', modes: ['storm', 'race']}, {k: 'make', icon: '✏️', en: 'Make', th: 'สร้างเอง', modes: ['set']}],   // 🌀 ss-r2 · ⚡ ss-r3d
  'paintpult': [{k: 'classic', icon: '🏝️', en: 'Classic', th: 'คลาสสิก', modes: ['classic', 'salvo', 'aim']}, {k: 'island', icon: '🗺️', en: 'Island', th: 'เกาะ', modes: ['terrain']}, {k: 'party', icon: '🎉', en: 'Party', th: 'ปาร์ตี้', modes: ['power', 'ffa']}, {k: 'puzzle', icon: '🧩', en: 'Puzzle', th: 'ปริศนา', modes: ['puzzle', 'daily', 'book']}, {k: 'chase', icon: '🕹️', en: 'Chase', th: 'ไล่จับ', modes: ['train', 'thief']}],   // 🏝️ pp-r1 + pp-r3a 🏹 aim + pp-r4c 🕹️ chase
  'gopalm': [{k: 'classic', icon: '🏛️', en: 'Classic Go', th: 'โกะแบบดั้งเดิม', modes: ['classic', 'capture', 'blitz']}, {k: 'magic', icon: '🎩', en: 'Magic Show', th: 'มายากลโชว์', modes: ['hidden', 'cards']}, {k: 'family', icon: '👨‍👩‍👧', en: 'Family', th: 'ครอบครัว', modes: ['pair']}, {k: 'puzzles', icon: '🧩', en: 'Puzzles', th: 'ปริศนา', modes: ['tricks']}],   // ⚫⚪ gp-r3 + gp-r4 + gp-r5 🧩 + gp-r6 ⏱️ (Blitz in 🏛️)
  'closecret': [{k: 'classic', icon: '🌡️', en: 'Classic', th: 'คลาสสิก', modes: ['classic', 'warm']}, {k: 'daily', icon: '🌟', en: 'Daily', th: 'ประจำวัน', modes: ['daily']}, {k: 'speed', icon: '⚡', en: 'Speed', th: 'ความเร็ว', modes: ['speed']}, {k: 'family', icon: '👥', en: 'Family', th: 'ครอบครัว', modes: ['hide', 'swap']}],   // 🌡️ cc-r5 + cc-r6 + cc-sw1
  'crackaword': [{k: 'classic', icon: '🔐', en: 'Classic', th: 'คลาสสิก', modes: ['classic', 'any']}, {k: 'chase', icon: '🏦', en: 'Chase', th: 'ไล่จับ', modes: ['corner', 'grand', 'endless']}, {k: 'speed', icon: '⚡', en: 'Challenge', th: 'ท้าทาย', modes: ['double', 'rush']}, {k: 'daily', icon: '🌟', en: 'Daily', th: 'ประจำวัน', modes: ['daily']}, {k: 'family', icon: '👥', en: 'Family', th: 'ครอบครัว', modes: ['setcode', 'swap']}],   // 🔐 cw-r3c
  'flingdom': [{k: 'daily', icon: '🌟', en: 'Daily', th: 'ประจำวัน', modes: ['dthrow', 'dend']}, {k: 'field', icon: '🗡️', en: 'Flingfield', th: 'ลานขว้าง', modes: ['javelin', 'shot', 'hammer', 'discus']}, {k: 'four', icon: '🏅', en: 'Fling Four', th: 'ขว้างครบสี่', modes: ['four']}, {k: 'bow', icon: '🏹', en: 'Flingbow', th: 'ลานธนู', modes: ['target', 'homing', 'kyudo', 'mounted']}, {k: 'siege', icon: '🏰', en: 'Siege Yard', th: 'ลานล้อมเมือง', modes: ['takewall', 'holdwall', 'siegelab']}],   // 🎯 fl-c3a · 🏹 fl-c3b · 🐎 fl-c4c · 🏰 fl-s1b
};

/* ============ 📏 BUILT_IN_GAMES (from Code.gs) ============ */
// Games that ship with the app add their own Games-tab row the first time
// the Gameroom opens — no script to run by hand. Safe to call every time:
// a row is only added when its GameID is missing. Edit a row in the sheet
// freely afterwards (name, icon, Status); it is never overwritten.
const BUILT_IN_GAMES = [
  { GameID: 'tdstories', GameName: 'TD-Stories', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Strategy + Reading (planning, choosing, story books, castle + dragon facts)',
    Status: 'Live', PageRoute: 'tdstories', Icon: '🏰', Description: 'Tower-defence story books: 🐉👑 Dra-Princess Diary — a princess and her dragon keep every knight, prince and king away from the tower. Before each wave your heroes level up: pick ONE skill card (5 colours 🔴🔵🟤🟢🟣, Lv 1–3), evolve at tier 5, ULTIMATE at tier 10. Diary pages + 💡 lesson cards between chapters. More books coming!' },
  { GameID: 'artifactory', GameName: 'Artifactory', SkillLevel: 'build · design · every age', STEAMFocus: 'Engineering + Design (how real machines work, materials, symmetry)',
    Status: 'Live', PageRoute: 'artifactory', Icon: '🏭', Description: 'The maker app: turn cups and trophies on the 🌀 lathe, polish and cut 💎 gems, paint and engrave on the 🎨 finish bench, make things for your room — then wear what you made in the 🪞 fitting mirror. Materials from your bag and the family shelf, ⭐ blueprint challenges, a real-life lesson at every machine' },
  { GameID: 'georead', GameName: 'GeoRead', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Reading + Phonics (letter sounds, blending, spelling)',
    Status: 'Live', PageRoute: 'georead', Icon: '🔤', Description: 'Phonics with letter boxes: your avatar carries letter boxes — tap one to hear its SOUND, bump them together to blend ("c… a… t… cat!"). 🔊 Phonics and 🧱 Word builder, 6 levels from s a t p to magic e and 2-syllable words, 6 house themes and letter-box looks to pick' },
  { GameID: 'geoscout', GameName: 'GeoScout', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Math (counting, + − × ÷, comparing, balance, shapes)',
    Status: 'Live', PageRoute: 'geoscout', Icon: '🔢', Description: 'Numbers you can touch: number blocks with faces — snap them to add, split to take away, copy to multiply, share to divide. ⚖️ Scale (> < = and balance, even weigh your avatar) and 🧱 Count (make the number), 6 house themes as blocks' },
  { GameID: 'wisdeck', GameName: 'WisDeck', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Science + World + History facts (flags, maps, animals, space, chemistry, inventions) in English + Thai',
    Status: 'Live', PageRoute: 'wisdeck', Icon: '🃏', Description: 'Learn-by-quiz card game: 1,840 real cards on 5 shelves (🌍 World · ⏳ Time · 🦁 Zoo · 🔬 Science · 🛠️ Human-made). 📚 Learn, 🧠 Quiz to win cards, then play 🔢 WisCount and 🂡 WisJack with your deck' },
  { GameID: 'eyes-brain', GameName: 'Eyes Brain Riot', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Memory + Numbers (chunking, working memory, patterns)',
    Status: 'Live', PageRoute: 'eyesbrain', Icon: '👀', Description: 'Number memory: tap 👀 Reveal, the number shows in little chunks for a few seconds, then type it back. 🔢 Classic, 🔁 Backwards, 🏔️ Challenge, pictures, letters, colours, 👂 Listen, ➕ Chain for 2–4 players, 🔥 combos and a 🧠 riot meter' },
  { GameID: 'polyplot', GameName: 'Polyplot', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Geometry + Strategy (polygons, tessellations, counting chains)',
    Status: 'Live', PageRoute: 'polyplot', Icon: '⬛', Description: 'Dots & boxes grown up: draw lines on square, triangle, hexagon, octagon and mixed dot maps — close a shape to own it. ⬜ Classic, 🏹 Hunt (run, coins, creatures, events, cards), 🏰 Fortiplot (build towers) and 🛡️ co-op waves, 1–4 players + robots' },
  { GameID: 'trash-pointer', GameName: 'Trash Pointer', SkillLevel: 'beginner', STEAMFocus: 'Environmental Science / Sorting',
    Status: 'Live', PageRoute: 'minigames', Icon: '🗑️', Description: 'Drag trash into the correct color-coded bin and help keep the park clean' },
  { GameID: 'maze', GameName: 'Maze Explorer', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Problem Solving / Spatial',
    Status: 'Live', PageRoute: 'maze', Icon: '🧭', Description: 'A brand-new maze every time, from Basic to Extreme' },
  { GameID: 'robot-adventure', GameName: 'Code the Robot', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Coding / Sequencing',
    Status: 'Live', PageRoute: 'robot', Icon: '🤖', Description: 'Write code to guide the robot past traffic, traps and storms' },
  { GameID: 'checkers', GameName: 'Checkers', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Strategy / Logic',
    Status: 'Live', PageRoute: 'checkers', Icon: '🔴', Description: 'Beat the bot from Basic to Extreme, or play a friend — classic, fantasy or futuristic boards' },
  { GameID: 'chess', GameName: 'Chess', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Strategy / Logic',
    Status: 'Live', PageRoute: 'chess', Icon: '♞', Description: 'Mini chess to the real thing: checkmate the bot or play a friend' },
  { GameID: 'pinball', GameName: 'Pinball', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Physics / Reflexes',
    Status: 'Live', PageRoute: 'pinball', Icon: '🎯', Description: '7 tables, a new layout every game: bonus scenes, Lucky Lights, multiball and the Break-out jackpot' },
  { GameID: 'hopper', GameName: 'Dodgy Hopper', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Timing / Reflexes',
    Status: 'Live', PageRoute: 'hopper', Icon: '🐸', Description: 'Hop your avatar across roads, rivers and rails in 6 wild worlds' },
  { GameID: 'turbo', GameName: 'Turbo Trail', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Timing / Reflexes',
    Status: 'Live', PageRoute: 'turbo', Icon: '🏎️', Description: 'Race to the finish before the clock runs out — jumps, drifts, rivals and wild worlds' },
  { GameID: 'memory', GameName: 'Memories Match', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Memory / Focus',
    Status: 'Live', PageRoute: 'memory', Icon: '🃏', Description: 'Flip the cards and find the pairs — pick a map (4×4 to 10×10) and a level (peeks, look-alikes, swaps, 💀 scramble), on your own or with up to 4 players' },
  { GameID: 'math-quest', GameName: 'Math Quest', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Math / Numbers',
    Status: 'Live', PageRoute: 'mathquest', Icon: '🧮', Description: 'Add, take away, times and share in 5 worlds — pictures for little ones, big numbers for big kids' },
  { GameID: 'double-up', GameName: 'Double Up', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Math / Strategy',
    Status: 'Live', PageRoute: 'doubleup', Icon: '🔀', Description: 'Slide the tiles — two the same join and grow up (2, 4, 8 … 4096): eggs to whales, rocks to galaxies' },
  { GameID: 'block-drop', GameName: 'Block Drop', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Spatial / Planning',
    Status: 'Live', PageRoute: 'blockdrop', Icon: '🧱', Description: 'Turn and drop the falling blocks to fill whole rows — faces, dinos, space cargo, gems and jigsaw pieces' },
  { GameID: 'pop-blocks', GameName: 'Pop Blocks', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Strategy / Patterns',
    Status: 'Live', PageRoute: 'popblocks', Icon: '🫧', Description: 'Tap groups of the same blocks to pop them — rockets, bombs, rainbows, missions and chicks to rescue' },
  { GameID: 'number-grid', GameName: 'Digitinct', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Logic / Numbers',
    Status: 'Live', PageRoute: 'numbergrid', Icon: '🔢', Description: 'Fill the grid so every row, column and box has each picture once — 4×4 up to the 17-clue Hardcore' },
  { GameID: 'number-board', GameName: 'Algebros', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Math / Words',
    Status: 'Live', PageRoute: 'numberboard', Icon: '➗', Description: 'Build number sentences like a crossword (3 + 4 = 7) — beat the robot or play together with 2–4 players' },
  { GameID: 'word-board', GameName: 'Lettercraft', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Words / Spelling',
    Status: 'Live', PageRoute: 'wordboard', Icon: '🔤', Description: 'Make words like a crossword with letter tiles — beat the robot or play together with 2–4 players' },
  { GameID: 'sweet-swap', GameName: 'Sweet Swap', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Strategy / Patterns',
    Status: 'Live', PageRoute: 'sweetswap', Icon: '🍬', Description: 'Swap two pictures to make rows of 3 — bouncers, crosses, bombs, rainbows and power cells, blockers to break, 7 picture sets' },
  { GameID: 'beat-corner', GameName: 'BeatCorner', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Music / Rhythm',
    Status: 'Live', PageRoute: 'beatcorner', Icon: '🎵', Description: 'Hit the beats when they reach the corner buttons — 6 levels × 10 songs, holds, slides, pop-up buttons and spinning spirals; plus 🎹 Piano, 🥁 Drums and 🎸 Band' },
  { GameID: 'pyraspike', GameName: 'PyraDive', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Sport / Physics (arcs, timing, teamwork)',
    Status: 'Live', PageRoute: 'pyradive', Icon: '🔥', Description: 'Volleyball with your avatar — Drive · Dink · Dunk: 3 touches a side (bump, set, DUNK), a 🔥 Pyra meter that turns your next move into a Pyra… move, roles 🚀 Drive · 🪶 Dink · 💥 Dunk. 🏐 PyraSpike Beach 2v2 · Small 3v3 · Full 6v6, 6 levels, 1–2 players.' },
  { GameID: 'pokadif', GameName: 'Pokadif', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Science / Observation (attention, comparing, counting)',
    Status: 'Live', PageRoute: 'pokadif', Icon: '🔍', Description: 'Be a little detective: two pictures look the same, but a few things changed — poke every difference. Every picture is made on the spot (never the same twice) in the 6 house scenes; 🎨 colour · ➖➕ missing / extra · 📏 size · 🔺 shape · 🔄 turn / flip · 🔢 count, 6 levels, 🔍 magnifier hints.' },
  { GameID: 'sciencetory', GameName: 'Sciencetory', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Science / Engineering (materials, forces, predicting)',
    Status: 'Live', PageRoute: 'sciencetory', Icon: '🔬', Description: 'Test the things YOU made in Artifactory like a real lab: press, pull, twist, bend, drop, spin, float … — guess first, then watch the gauge. A test can break a thing (fix it with 🔧 repair, broken is never lost). ⚙️ Mechanic now; ⚗️ Chemistry, 🌈 Optics, 🌌 Cosmic and more coming.' },
  { GameID: 'sla-brall', GameName: 'SlaBrall', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Sport / Physics (spin, bounce, angles)',
    Status: 'Live', PageRoute: 'slabrall', Icon: '🏓', Description: '6 racket sports in one: SlaShot table hockey, SlaPoof pickleball, SlaBall tennis, SlaPong ping-pong, SlaBam badminton, SlaWall squash — beat the robot, play 2 players or 2 vs 2, spin shots and 14 power-ups' },
  { GameID: 'blasoff', GameName: 'BlasOff', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Sport / Physics (passing angles, power, teamwork)',
    Status: 'Live', PageRoute: 'blasoff', Icon: '⚽', Description: 'Soccer with your avatar — 4v4 · 7v7 · 11v11, 🥅 futsal and a 🏙️ street cage 1v1: pass, shoot, tricks, nutmegs and volleys, shout to your robot keeper, 6 levels with real rules from offside to yellow cards' },
  { GameID: 'pose-party', GameName: 'Pose Party', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Movement / Body awareness (angles, balance)',
    Status: 'Live', PageRoute: 'poseparty', Icon: '📷', Description: 'Copy the poses with your whole body — the camera checks how close you are! Classic levels, 60-second Speed and Copy Me' },
  { GameID: 'brawl-buddies', GameName: 'Brawl Buddies', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Reflex / Timing (high, low, combos)',
    Status: 'Live', PageRoute: 'brawlbuddies', Icon: '🥊', Description: 'Cartoon bonk battle with your avatar — boop, bonk, block, uppercut and juggle up to 5 bounces. Beat Robo-Buddy on 6 levels or play 2 players on one keyboard' },
  { GameID: 'alignext', GameName: 'Alignext', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Logic / Strategy (lines, blocking, planning ahead)',
    Status: 'Live', PageRoute: 'alignext', Icon: '🔴', Description: 'Line them up! 🔴 Drop discs into the stand or ❌⭕ Omnifile pieces anywhere on the board — beat Robo on 6 levels, 2 players or 3–4 in Drop, best of 3' },
  { GameID: 'snakeast', GameName: 'Snakize', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Planning / Spatial thinking (paths, loops, area)',
    Status: 'Live', PageRoute: 'snakize', Icon: '🐍', Description: 'Ride your snake! 🍎 Snakeast grid snake, 🧭 Snakigate free-steering arena with family snakes, 🏰 Snakastle land grab and 📜 Snaketale story quests — 6 levels, 2 players on one keyboard' },
  { GameID: 'soul-bopper', GameName: 'Soul Bopper', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Strategy / Planning (pop shapes, chain reactions, escape routes)',
    Status: 'Live', PageRoute: 'soulbopper', Icon: '👻', Description: 'Bomber maze with your avatar — plant, pop in a + shape, grab power-ups and come back as a ghost. ⚔️ Battle, 💩 Classic Avatar, 🏳️ Hold the land and 🗺️ Stage, 1–4 players + bots' },
  { GameID: 'workshop', GameName: 'Furniture Workshop', SkillLevel: 'build · decorate · vote', STEAMFocus: 'Design / Making',
    Status: 'Live', PageRoute: 'workshop', Icon: '🔨', Description: 'Build your own beds, chairs, lamps and more — use them in My Room, give them, and win the Design Show' },
  { GameID: 'avatarealm', GameName: 'AvataRealm', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Strategy + Planning (economy, counters, formations, map reading)',
    Status: 'Live', PageRoute: 'avatarealm', Icon: '🏰', Description: 'Avatar town battles on a floating island: 🪙 gather, 🏗️ build your town, 👥 train little Minivatars (🛡️ 🔱 🏹 🐴 … every role beats one and loses to another), group them into squads with 🎖️ formations and knock down the rival House. 🦖 Raptor Ridge or 🤖 Bolt Works vs 1–5 robot towns, 6 levels from guided 🌱 Basic to 💀 Hardcore.' },   // 🏰⚔️ ar-r1c-b
  { GameID: 'avateer', GameName: 'Avateer', SkillLevel: 'story · 🌱 guided help', STEAMFocus: 'Story + Exploring (listening, counting coins, crafting, kindness)',
    Status: 'Live', PageRoute: 'avateer', Icon: '🧳', Description: 'Travel the floating islands with your own avatar and Pudding the baby elephant. 🇹🇭 Island 1 Elephant Jungle: 🦘 hop, 🎭 wave + breathe, 🃏 card battles with your pet, 🐾 befriend, 🔔 brain chests, 🛒 shop, ⚒️ craft and help the village. 3 save files · 🇹🇭 / EN.' },   // 🧳 av-s1c: ONLINE (Island 1 slice S1)
  { GameID: 'gopalm', GameName: 'GOpalm', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Strategy / Counting land',
    Status: 'Live', PageRoute: 'gopalm', Icon: '⚫⚪', Description: 'Surround stones to win land!' },   // gp-r0
  { GameID: 'closecret', GameName: 'Closecret', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Words / Meaning',
    Status: 'Live', PageRoute: 'closecret', Icon: '🌡️', Description: 'Guess any word — get warmer, find the secret!' },   // cc-r0
  { GameID: 'spellspin', GameName: 'SpellSpin', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Spelling / Words',
    Status: 'Live', PageRoute: 'spellspin', Icon: '🌀', Description: 'Swipe the letters to fill the words!' },   // ss-r0
  { GameID: 'imaword', GameName: 'ImaWord', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Words / Spelling',
    Status: 'Live', PageRoute: 'imaword', Icon: '🖼️', Description: 'Clap 2 pictures into 1 word!' },   // iw-r1
  { GameID: 'crackaword', GameName: 'Crackaword', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Spelling / Logic',
    Status: 'Live', PageRoute: 'crackaword', Icon: '🔐', Description: 'Find the secret word and open the vault!' },   // cw-r0
  { GameID: 'paintpult', GameName: 'Paintpult', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Logic / Coordinates / Probability',
    Status: 'Live', PageRoute: 'paintpult', Icon: '🏝️', Description: 'Splat the hidden fort!' },   // paintpult-r0
  { GameID: 'boxstery', GameName: 'Boxstery', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Logic / Spatial',
    Status: 'Live', PageRoute: 'boxstery', Icon: '🗝️', Description: 'Turn the box, find the locks, open them in order!' },   // pb-r0
  { GameID: 'dashboree', GameName: 'Dashboree', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Movement / Timing',
    Status: 'Live', PageRoute: 'dashboree', Icon: '🎉', Description: 'Run every station, win the party!' },   // db-r0a
  { GameID: 'flingdom', GameName: 'Flingdom', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Physics / Angles & forces',
    Status: 'Live', PageRoute: 'flingdom', Icon: '🎯', Description: 'Fling it far, land it true!' },   // fl-c2
  { GameID: 'nogshot', GameName: 'Nogshot', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Physics / Angles / Planning',
    Status: 'Live', PageRoute: 'nogshot', Icon: '⛳', Description: 'Swing, roll and sink it in the cup!' },   // nog-r1
  { GameID: 'taglight', GameName: 'Taglight', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Physics / Cover & arcs / Planning',
    Status: 'Live', PageRoute: 'taglight', Icon: '💡', Description: 'Tag them with light, then glow back home!' },   // tg-r0
  { GameID: 'sortopus', GameName: 'Sortopus', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Sorting / Science',
    Status: 'Live', PageRoute: 'sortopus', Icon: '🐙', Description: 'Help Sortopus put everything where it belongs!' },   // sort-b1
  { GameID: 'typonster', GameName: 'Typonster', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Keyboard / Language',
    Status: 'Live', PageRoute: 'typonster', Icon: '👾', Description: 'Feed Qwerty the right letters — every key lays one more rail!' },   // ty-r0
  { GameID: 'gridrone', GameName: 'Gridrone', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Maps / Coordinates',
    Status: 'Live', PageRoute: 'gridrone', Icon: '🛸', Description: 'Fly, spot it, radio its spot — fill the map!' },   // gd-r0
  { GameID: 'creatursue', GameName: 'Creatursue', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Science / Nature',
    Status: 'Live', PageRoute: 'creatursue', Icon: '🔭', Description: 'Find them, snap them, learn their secrets!' },   // cs-r0
  { GameID: 'glowkeep', GameName: 'Glowkeep TD', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Engineering / Maths',
    Status: 'Live', PageRoute: 'glowkeep', Icon: '🏮', Description: 'Build the road, keep the lantern glowing!' },   // gk-r0 · 🎴 gr-33 Live (Aowu 2026-12-19: "glowkeep need a place in game room")
  { GameID: 'globearth', GameName: 'Globearth', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Science / Geography',
    Status: 'Live', PageRoute: 'globearth', Icon: '🌋', Description: 'Shape the Earth — find out why it looks the way it does!' },   // ge-r0
  { GameID: 'nurterrace', GameName: 'Nurterrace', SkillLevel: 'beginner', STEAMFocus: 'Science / Living things',
    Status: 'Live', PageRoute: 'nurterrace', Icon: '🪴', Description: 'Care for a little friend in your own garden!' },   // nur-r1 · nur-r8 Live (Aowu 2027-01-02 22:22 "Yes, open it")
  { GameID: 'iotaspark', GameName: 'Iotaspark', SkillLevel: 'beginner', STEAMFocus: 'Science / Magnets and metal',
    Status: 'Soon', PageRoute: 'iotaspark', Icon: '💛', Description: 'Look after Ferrio, a puppy made of iron!' },   // is-2 (Soon until the whole game is ready)
  { GameID: 'numbrew', GameName: 'Numbrew 24', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Math / Mental arithmetic',
    Status: 'Live', PageRoute: 'numbrew', Icon: '🧪', Description: 'Mix four brews into one perfect 24!' },   // nb-r1
  { GameID: 'pultrick', GameName: 'Pultrick', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Pulleys / Force',
    Status: 'Live', PageRoute: 'pultrick', Icon: '🪝', Description: 'Build a pulley rig and lift the giant load with the lightest pull!' },   // pul-r0
  { GameID: 'gearide', GameName: 'Gearide', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Science / Chemistry / Machines',
    Status: 'Live', PageRoute: 'gearide', Icon: '⚙️', Description: 'Ride a clockwork dragon, mix it and fling it!' },   // ff-d9
  { GameID: 'stellore', GameName: 'Stellore', SkillLevel: 'beginner · intermediate · advanced', STEAMFocus: 'Science / Strategy',
    Status: 'Live', PageRoute: 'stellore', Icon: '☄️', Description: 'Fuse falling space rocks and guide the lost little stars home!' },   // st-r0
];

/* ============ 📏 MAZE_LEVEL_NAMES (from Code.gs) ============ */
const MAZE_LEVEL_NAMES = ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'];

/* ============ 📏 LEVEL_GAMES (from Code.gs) ============ */
// Same model as the maze: Progress row (GameID, SeriesID 'main'),
// UnlockedLevel = levels cleared (0-5), Tokens = one badge per level.
const LEVEL_GAMES = {
  'gearide': {   // ⚙️ ff-d9 arena matches against five robots; matches with friends are never saved
    badges: ['Gearide Basic', 'Gearide Junior', 'Gearide Intermediate', 'Gearide Hard', 'Gearide Extreme', 'Gearide Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'stellore': {   // ☄️ st-r0
    badges: ['Stellore Basic', 'Stellore Junior', 'Stellore Intermediate', 'Stellore Hard', 'Stellore Extreme', 'Stellore Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'pultrick': {   // 🪝 pul-r0
    badges: ['Pultrick Basic', 'Pultrick Junior', 'Pultrick Intermediate', 'Pultrick Hard', 'Pultrick Extreme', 'Pultrick Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'treasode': {   // 🗺️ td-r2 — no levels and no scores: the row only opens getLevelGameData (players, avatars, settings) for the page. Not in the Gameroom yet, so no GAMES row
    badges: [], levelNames: []
  },
  'iotaspark': {   // 💛 is-2 — no levels and no scores: the row only opens getLevelGameData (players, avatars, settings) for the page
    badges: [], levelNames: [],
  },
  'nurterrace': {   // 🪴 nur-r1 — no levels and no scores: a pet to care for. The row only opens getLevelGameData (players, avatars, settings) for the page
    badges: [], levelNames: [],
  },
  'numbrew': {   // 🧪 nb-r1
    badges: ['Numbrew Basic', 'Numbrew Junior', 'Numbrew Intermediate', 'Numbrew Hard', 'Numbrew Extreme', 'Numbrew Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'globearth': {   // 🌋 ge-r0
    badges: ['Globearth Basic', 'Globearth Junior', 'Globearth Intermediate', 'Globearth Hard', 'Globearth Extreme', 'Globearth Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'pinball3d': {   // 🎯🧊 c3-pb2 Pinball 3D (the Pinball cover's 3D side) — its OWN board, never mixed with the 2D 'pinball' scores
    badges: ['Pinball 3D Basic', 'Pinball 3D Junior', 'Pinball 3D Intermediate', 'Pinball 3D Hard', 'Pinball 3D Extreme', 'Pinball 3D Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'pinball3d-duo': {   // 👥🧊 c3-pb7c Pinball 3D "Two Shores", the table for two — its OWN board, never mixed with solo; theme = 🤝 Sing together | 🏁 Song race
    badges: ['Two Shores Basic', 'Two Shores Junior', 'Two Shores Intermediate', 'Two Shores Hard', 'Two Shores Extreme', 'Two Shores Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'blasoff3d': {   // ⚽🧊 bo3-2 BlasOff 3D (penalties + Street 1v1) — its OWN board, never mixed with the 2D 'blasoff' scores; theme = Penalties | Street 1v1
    badges: ['BlasOff 3D Basic', 'BlasOff 3D Junior', 'BlasOff 3D Intermediate', 'BlasOff 3D Pro', 'BlasOff 3D Legend'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Pro', 'Legend'],
  },
  'block-drop3d': {   // 🧱🧊 c3-bd2 Block Drop 3D (the Block Drop cover's 3D side, The Crane's Long Night) — its OWN board, never mixed with the 2D 'block-drop' scores
    badges: ['Block Drop 3D Basic', 'Block Drop 3D Junior', 'Block Drop 3D Intermediate', 'Block Drop 3D Hard', 'Block Drop 3D Extreme', 'Block Drop 3D Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'stacking-sim3d': {   // 📦🧊 c3-st2 Stack It 3D (the Stack It cover's 3D side, Grandpa Bo's Escape Book) — its OWN board, never mixed with the 2D 'stacking-sim' scores
    badges: ['Stack It 3D Basic', 'Stack It 3D Junior', 'Stack It 3D Intermediate', 'Stack It 3D Hard', 'Stack It 3D Extreme', 'Stack It 3D Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'maze3d': {   // 🧭🧊 c3-mz2 Maze 3D (the Maze cover's 3D side) — its OWN board, never mixed with the 2D 'maze' scores
    badges: ['Maze 3D Basic', 'Maze 3D Junior', 'Maze 3D Intermediate', 'Maze 3D Hard', 'Maze 3D Extreme', 'Maze 3D Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'glowkeep': {   // 🏮 gk-r0
    badges: ['Glowkeep Basic', 'Glowkeep Junior', 'Glowkeep Intermediate', 'Glowkeep Hard', 'Glowkeep Extreme', 'Glowkeep Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'creatursue': {   // 🔭 cs-r0
    badges: ['Guide Badge', 'Tracker Badge', 'Wild Badge'],   // cs-r6 (Aowu 2026-12-23): 3 ways to explore instead of Basic … Hardcore; badges won before stay with the player
    levelNames: ['Guided Walk', 'Tracker', 'Wild Rainforest'],
  },
  'gridrone': {   // 🛸 gd-r0
    badges: ['Gridrone Basic', 'Gridrone Junior', 'Gridrone Intermediate', 'Gridrone Hard', 'Gridrone Extreme', 'Gridrone Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'typonster': {   // 👾 ty-r0
    badges: ['Typonster Basic', 'Typonster Junior', 'Typonster Intermediate', 'Typonster Hard', 'Typonster Extreme', 'Typonster Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'sortopus': {   // 🐙 sort-b1
    badges: ['Sortopus Basic', 'Sortopus Junior', 'Sortopus Intermediate', 'Sortopus Hard', 'Sortopus Extreme', 'Sortopus Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'taglight': {   // 💡 tg-r0
    badges: ['Taglight Basic', 'Taglight Junior', 'Taglight Intermediate', 'Taglight Hard', 'Taglight Extreme', 'Taglight Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'nogshot': {   // ⛳ nog-r1
    badges: ['Nogshot Basic', 'Nogshot Junior', 'Nogshot Intermediate', 'Nogshot Hard', 'Nogshot Extreme', 'Nogshot Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'flingdom': {   // 🎯 fl-c2
    badges: ['Flingdom Basic', 'Flingdom Junior', 'Flingdom Intermediate', 'Flingdom Hard', 'Flingdom Extreme', 'Flingdom Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'flingbow': {   // 🏹 fl-c3b — 🎯 Flingdom's archery board (Theme '🎯 Target · 6 ends'; cleared = the level's average per arrow)
    badges: ['Flingbow Basic', 'Flingbow Junior', 'Flingbow Intermediate', 'Flingbow Hard', 'Flingbow Extreme', 'Flingbow Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'flingsiege': {   // 🏰 fl-s1b — 🎯 Flingdom's Siege Yard board (Theme '🧪 Siege Lab · 3 jobs'; cleared = jobs done ≥ the level's goal)
    badges: ['Siege Yard Basic', 'Siege Yard Junior', 'Siege Yard Intermediate', 'Siege Yard Hard', 'Siege Yard Extreme', 'Siege Yard Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'dashboree': {   // 🎉 db-r0a
    badges: ['Dashboree Basic', 'Dashboree Junior', 'Dashboree Intermediate', 'Dashboree Hard', 'Dashboree Extreme', 'Dashboree Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'boxstery': {   // 🗝️ pb-r0
    badges: ['Boxstery Basic', 'Boxstery Junior', 'Boxstery Intermediate', 'Boxstery Hard', 'Boxstery Extreme', 'Boxstery Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'paintpult': {   // 🏝️ paintpult-r0
    badges: ['Paintpult Basic', 'Paintpult Junior', 'Paintpult Intermediate', 'Paintpult Hard', 'Paintpult Extreme', 'Paintpult Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'crackaword': {   // 🔐 cw-r0
    badges: ['Crackaword Basic', 'Crackaword Junior', 'Crackaword Intermediate', 'Crackaword Hard', 'Crackaword Extreme', 'Crackaword Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'imaword': {   // 🖼️ iw-r1
    badges: ['ImaWord Basic', 'ImaWord Junior', 'ImaWord Intermediate', 'ImaWord Hard', 'ImaWord Extreme', 'ImaWord Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'spellspin': {   // 🌀 ss-r0
    badges: ['SpellSpin Basic', 'SpellSpin Junior', 'SpellSpin Intermediate', 'SpellSpin Hard', 'SpellSpin Extreme', 'SpellSpin Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'closecret': {   // 🌡️ cc-r0
    badges: ['Closecret Basic', 'Closecret Junior', 'Closecret Intermediate', 'Closecret Hard', 'Closecret Extreme', 'Closecret Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'gopalm': {   // ⚫⚪ gp-r0
    badges: ['GOpalm Basic', 'GOpalm Junior', 'GOpalm Intermediate', 'GOpalm Hard', 'GOpalm Extreme', 'GOpalm Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'avatarealm': {   // 🏰⚔️ AvataRealm (ar-r1c) — Theme column = "🦖 Jungle · <S|M|L> · 🦖 vs 🤖"
    badges: ['Realm Basic', 'Realm Junior', 'Realm Intermediate', 'Realm Hard', 'Realm Extreme', 'Realm Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 🏰 TD-Stories (td-1): one Archive board per BOOK — the Theme column says the chapter ("📖 Ch 1 · The Lonely Tower")
  'td-draprincess': {
    badges: ['Diary Basic', 'Diary Junior', 'Diary Intermediate', 'Diary Hard', 'Diary Extreme', 'Diary Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'td-farmer': {   // 👨‍🌾 TD-Stories book 2 · Farmer Delusion (fd-1) — Theme column = "📖 Ch N · title"
    badges: ['Farm Basic', 'Farm Junior', 'Farm Intermediate', 'Farm Hard', 'Farm Extreme', 'Farm Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'td-coral': {   // 🐙 TD-Stories book 3 · Coral Keeper (cp-1a) — Theme column = "🐙 Ch N · title"
    badges: ['Reef Basic', 'Reef Junior', 'Reef Intermediate', 'Reef Hard', 'Reef Extreme', 'Reef Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'td-night': {   // 🐱 TD-Stories book 4 · Night Market Guardian (nm-1a), Theme column = "🐱 Ch N · title"
    badges: ['Market Basic', 'Market Junior', 'Market Intermediate', 'Market Hard', 'Market Extreme', 'Market Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 🏭 Artifactory: ⭐ blueprint challenges — one Archive board, the Theme column says the station ("🌀 Lathe · Cup"); the detail card shows the best per station
  'artifactory': {
    badges: ['Maker Basic', 'Maker Junior', 'Maker Intermediate', 'Maker Hard', 'Maker Extreme', 'Maker Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 🔤 GeoRead (plan GeoRead): one Archive board for every way to play (the Theme column says the mode: "🔊 Phonics · 🦖 Jungle Gate")
  'georead': {
    badges: ['Reader Basic', 'Reader Junior', 'Reader Intermediate', 'Reader Hard', 'Reader Extreme', 'Reader Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 🔢 GeoScout: one Archive board for every way to play (the Theme column says the way: "⚖️ Scale · 🦖 Dino Quarry"); the detail card shows the best per way
  'geoscout': {
    badges: ['Scout Basic', 'Scout Junior', 'Scout Intermediate', 'Scout Hard', 'Scout Extreme', 'Scout Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 🃏 WisDeck (plan 11z): three Archive boards on one page — 🧠 quiz (Theme column = the category), 🔢 WisCount and 🂡 WisJack (vs the robot)
  'wisdeck': {
    badges: ['Card Basic', 'Card Junior', 'Card Intermediate', 'Card Hard', 'Card Extreme', 'Card Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'wiscount': {
    badges: ['Count Basic', 'Count Junior', 'Count Intermediate', 'Count Hard', 'Count Extreme', 'Count Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'wisjack': {
    badges: ['Jack Basic', 'Jack Junior', 'Jack Intermediate', 'Jack Hard', 'Jack Extreme', 'Jack Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 👀🧠 Eyes Brain Riot (plan 11k): one Archive board for every way to play (the Theme column says the way: "🔢 Classic · 🦖 Dino Den")
  'eyes-brain': {
    badges: ['Brain Basic', 'Brain Junior', 'Brain Intermediate', 'Brain Hard', 'Brain Extreme', 'Brain Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // ⬛ Polyplot (plan 11l): one Archive board for every mode (Classic / Hunt / Fortiplot / co-op)
  'polyplot': {
    badges: ['Plot Basic', 'Plot Junior', 'Plot Intermediate', 'Plot Hard', 'Plot Extreme', 'Plot Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'soul-bopper': {
    badges: ['Bopper Basic', 'Bopper Junior', 'Bopper Intermediate', 'Bopper Hard', 'Bopper Extreme', 'Bopper Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 🔴 Alignext (plan 11x): one game page, two Archive boards — 'alignext' = 🔴 Drop, 'omnifile' = ❌⭕ Omnifile
  'alignext': {
    badges: ['Line Basic', 'Line Junior', 'Line Intermediate', 'Line Hard', 'Line Extreme', 'Line Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 🗺️ Brawenture (plan 11i-2): the adventure mode inside Brawl Buddies — one Archive board, level = tale (Theme column = difficulty)
  'brawenture': {
    badges: ['Playground Hero', 'Candy Hero', 'Castle Hero', 'Zombie Hero', 'Town Hero', 'Sea Hero'],
    levelNames: ['Playground Rumble', 'Candy Factory Defense', 'Castle Climb', 'Zombie Crawl', 'Monster Outbreak', 'Undersea Rescue'],
  },
  'omnifile': {
    badges: ['Omni Basic', 'Omni Junior', 'Omni Intermediate', 'Omni Hard', 'Omni Extreme', 'Omni Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 🐍 Snakize (plan 11y): one game page, three Archive boards — 'snakeast' = 🍎 grid snake, 'snakigate' = 🧭 arena, 'snakastle' = 🏰 land grab (📜 Snaketale = story progress only)
  'snakeast': {
    badges: ['Feast Basic', 'Feast Junior', 'Feast Intermediate', 'Feast Hard', 'Feast Extreme', 'Feast Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'snakigate': {
    badges: ['Slither Basic', 'Slither Junior', 'Slither Intermediate', 'Slither Hard', 'Slither Extreme', 'Slither Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'snakastle': {
    badges: ['Castle Basic', 'Castle Junior', 'Castle Intermediate', 'Castle Hard', 'Castle Extreme', 'Castle Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'brawl-buddies': {
    badges: ['Bonk Basic', 'Bonk Junior', 'Bonk Intermediate', 'Bonk Hard', 'Bonk Extreme', 'Bonk Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'number-grid': {
    badges: ['Grid Basic', 'Grid Junior', 'Grid Intermediate', 'Grid Hard', 'Grid Extreme', 'Grid Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'picnic-spots': {   // 🧺 dg-3c: Digitinct's Picnic Spots board — Theme column = "🗺️ 6 × 6 · morning" or "🌟 Daily Picnic · yyyy-MM-dd"
    badges: ['Picnic Basic', 'Picnic Junior', 'Picnic Intermediate', 'Picnic Hard', 'Picnic Extreme', 'Picnic Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'pop-blocks': {
    badges: ['Pop Basic', 'Pop Junior', 'Pop Intermediate', 'Pop Hard', 'Pop Extreme', 'Pop Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'block-drop': {
    badges: ['Drop Basic', 'Drop Junior', 'Drop Intermediate', 'Drop Hard', 'Drop Extreme', 'Drop Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'pose-party': {
    badges: ['Pose Basic', 'Pose Junior', 'Pose Intermediate', 'Pose Hard', 'Pose Extreme', 'Pose Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'pyradive3d-takraw': {   // 🔥🦶 tk2 PyraDive 3D takraw — its OWN board beside the volleyball; theme = 🦶 Takraw 1v1 | 2v2 | 3v3
    badges: ['Takraw 3D Basic', 'Takraw 3D Junior', 'Takraw 3D Intermediate', 'Takraw 3D Hard', 'Takraw 3D Extreme', 'Takraw 3D Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'pyradive3d': {   // 🔥🧊 pd3-6 PyraDive 3D (the PyraDive cover's 3D side, beach volleyball) — its OWN board, never mixed with 'pyraspike'; Basic to Intermediate are open so far
    badges: ['PyraDive 3D Basic', 'PyraDive 3D Junior', 'PyraDive 3D Intermediate', 'PyraDive 3D Hard', 'PyraDive 3D Extreme', 'PyraDive 3D Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 🔥 PyraDive (pd-1): one page, one board per sport — 'pyraspike' 🏐 (R1) · 'pyrastrike' 🦶 (R2) · 'pyraspark' ⚡ (R3); Theme = '<mode> · <arena>'
  'pyraspike': {
    badges: ['Spike Basic', 'Spike Junior', 'Spike Intermediate', 'Spike Hard', 'Spike Extreme', 'Spike Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'blasoff': {   // ⚽ bo-1
    badges: ['Kick Basic', 'Kick Junior', 'Kick Intermediate', 'Kick Hard', 'Kick Extreme', 'Kick Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 🔍 Pokadif (pk-1): one board — 🖼️ Find the Difference cases (3 pictures); Theme = '🖼️ Spot · <scene>'. R2 adds ⏱️ Arcade on its own board.
  'pokadif': {
    badges: ['Rookie Eye', 'Sharp Spotter', 'Clue Finder', 'Keen Inspector', 'Super Sleuth', 'Master Detective'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 🔬 Sciencetory (sc-1): one board — Theme = '<section> · <test>' ('⚙️ Mechanic · Press')
  'sciencetory': {
    badges: ['Lab Basic', 'Lab Junior', 'Lab Intermediate', 'Lab Hard', 'Lab Extreme', 'Lab Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // ⏱️ Pokadif Photo Hunt Arcade (pk-2b): pictures in a row against the clock; cleared = ✅ checkpoint 1 (5 pictures); Theme = '⏱️ Arcade · <scene>'
  'pokadif-arcade': {
    badges: ['Quick Eye', 'Fast Finder', 'Speed Sleuth', 'Turbo Spotter', 'Lightning Detective', 'Arcade Legend'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 📖 Pokadif Detective Adventure (pk-3a): one case = 3 chapters; Theme = '📖 <case icon> <case name>'
  'pokadif-case': {
    badges: ['Case Rookie', 'Clue Collector', 'Trail Tracker', 'Code Cracker', 'Super Sleuth', 'Legend Detective'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'sla-brall': {
    badges: ['Rally Basic', 'Rally Junior', 'Rally Intermediate', 'Rally Hard', 'Rally Extreme', 'Rally Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'beat-corner': {
    badges: ['Beat Basic', 'Beat Junior', 'Beat Intermediate', 'Beat Hard', 'Beat Extreme', 'Beat Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  // 🎹 🥁 BeatCorner Piano + Drums (plan 11-bc): two more ways to play inside BeatCorner, each its own Archive board (6 songs a level, pass 3)
  'beat-piano': {
    badges: ['Piano Basic', 'Piano Junior', 'Piano Intermediate', 'Piano Hard', 'Piano Extreme', 'Piano Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'beat-drums': {
    badges: ['Drums Basic', 'Drums Junior', 'Drums Intermediate', 'Drums Hard', 'Drums Extreme', 'Drums Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'sweet-swap': {
    badges: ['Sweet Basic', 'Sweet Junior', 'Sweet Intermediate', 'Sweet Hard', 'Sweet Extreme', 'Sweet Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'word-board': {
    badges: ['Words Basic', 'Words Junior', 'Words Intermediate', 'Words Hard', 'Words Extreme', 'Words Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'number-board': {
    badges: ['Board Basic', 'Board Junior', 'Board Intermediate', 'Board Hard', 'Board Extreme', 'Board Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'double-up': {
    badges: ['Double Basic', 'Double Junior', 'Double Intermediate', 'Double Hard', 'Double Extreme', 'Double Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'math-quest': {
    badges: ['Math Basic', 'Math Junior', 'Math Intermediate', 'Math Hard', 'Math Extreme', 'Math Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'memory': {
    badges: ['Memory Basic', 'Memory Junior', 'Memory Intermediate', 'Memory Hard', 'Memory Extreme', 'Memory Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'turbo': {
    badges: ['Turbo Basic', 'Turbo Junior', 'Turbo Intermediate', 'Turbo Hard', 'Turbo Extreme', 'Turbo Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'hopper': {
    badges: ['Hopper Basic', 'Hopper Junior', 'Hopper Intermediate', 'Hopper Hard', 'Hopper Extreme', 'Hopper Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'pinball': {
    badges: ['Pinball Basic', 'Pinball Junior', 'Pinball Intermediate', 'Pinball Hard', 'Pinball Extreme', 'Pinball Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'chess': {
    badges: ['Chess Basic', 'Chess Junior', 'Chess Intermediate', 'Chess Hard', 'Chess Extreme', 'Chess Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'checkers': {
    badges: ['Checkers Basic', 'Checkers Junior', 'Checkers Intermediate', 'Checkers Hard', 'Checkers Extreme', 'Checkers Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'robot-adventure': {
    badges: ['Robot Basic', 'Robot Junior', 'Robot Intermediate', 'Robot Hard', 'Robot Extreme', 'Robot Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
  },
  'stacking-sim': {
    badges: ['Stack Basic', 'Stack Junior', 'Stack Intermediate', 'Stack Hard', 'Stack Extreme', 'Stack Hardcore'],
    levelNames: ['Basic', 'Junior', 'Intermediate', 'Hard', 'Extreme', 'Hardcore'],
    // Before the rework the game had 3 fixed levels in a 'building' series
    // (badges "Cozy Cottage Badge", "Clock Tower Badge", "Sky Tower Badge").
    // Each one cleared there counts as one level cleared here.
    legacyCleared: function (name) {
      const old = getProgress(name, 'stacking-sim').filter(r => r.SeriesID === 'building')[0];
      if (!old) return 0;
      return Math.min(3, String(old.Tokens || '').split(',').map(t => t.trim()).filter(Boolean).length);
    },
  },
};

/* ============ 📏 FEAT_DEFS (from Code.gs) ============ */
const FEAT_DEFS = {
  'gearide': {   // ⚙️ ff-d9 — sent with saveLevelResult after every arena match
    wins: { name: 'Arena Winner', icon: '🏆', kind: 'sum', tiers: [1, 10, 40] },
    tags: { name: 'Sharp Flinger', icon: '🎯', kind: 'sum', tiers: [25, 200, 1000] },
    mixes: { name: 'Belly Chemist', icon: '⚗️', kind: 'sum', tiers: [10, 75, 300] },
    broke: { name: 'Parts broken', icon: '🔩', kind: 'sum', hidden: true },
    games: { name: 'Matches', icon: '⚙️', kind: 'sum', hidden: true },
  },
  'stellore': {   // ☄️ st-r0 — the stats the page sends with saveLevelResult (rename them with your game's own)
    home: { name: 'Star Guide', icon: '🌠', kind: 'sum', tiers: [200, 1000, 5000] },
    starsMade: { name: 'Star Maker', icon: '⭐', kind: 'sum', tiers: [3, 15, 60] },
    galaxies: { name: 'Galaxy Grower', icon: '🌌', kind: 'sum', tiers: [1, 5, 20] },
    worlds: { name: 'Worlds made', icon: '🪐', kind: 'sum', hidden: true },
    nights: { name: 'Nights', icon: '🌙', kind: 'sum', hidden: true },
    games: { name: 'Rounds', icon: '☄️', kind: 'sum', hidden: true },
  },
  'pultrick': {   // 🪝 pul-r0 — the stats the page sends with saveLevelResult (rename them with your game's own)
    parHits: { name: 'Par Master', icon: '🎯', kind: 'sum', tiers: [5, 25, 100] },
    liftKg: { name: 'Strong Rope', icon: '🪢', kind: 'sum', tiers: [500, 5000, 25000] },
    timesWeight: { name: 'Times my weight', icon: '💪', kind: 'max', hidden: true },
    links: { name: 'Weakest Link Finder', icon: '🔎', kind: 'sum', tiers: [3, 15, 50] },   // pul-r10 Master Craft: a rig made stronger after its weakest link was shown
    team: { name: 'Heave Ho Crew', icon: '🤝', kind: 'sum', tiers: [3, 12, 40] },   // pul-r11a Team Pull: a long load lifted together and kept level
    scholar: { name: 'Rig School done', icon: '🎓', kind: 'max', hidden: true },   // pul-r2: all 7 lessons
    wheels: { name: 'Wheels hung', icon: '🛞', kind: 'sum', hidden: true },
    cracks: { name: 'Cracks', icon: '💥', kind: 'sum', hidden: true },
    games: { name: 'Jobs', icon: '🪝', kind: 'sum', hidden: true },
  },
  'numbrew': {   // 🧪 nb-r1 — the stats the page sends with saveLevelResult (rename them with your game's own)
    brews: { name: 'Perfect Brews', icon: '🧪', kind: 'sum', tiers: [24, 120, 480] },
    bestStreak: { name: 'Gold Nose', icon: '👃', kind: 'max', tiers: [5, 10, 20] },
    daily: { name: 'Handprints', icon: '🖐️', kind: 'sum', tiers: [3, 14, 50] },
    magic: { name: 'Magic Signs', icon: '✨', kind: 'sum', tiers: [10, 50, 200] },
    tip: { name: 'Best tip', icon: '🪙', kind: 'max', hidden: true },
    trav0: { name: 'Easy sips track', icon: '🛤️', kind: 'max', hidden: true },
    trav1: { name: 'House specials track', icon: '🛤️', kind: 'max', hidden: true },
    trav2: { name: 'Secret Menu track', icon: '🛤️', kind: 'max', hidden: true },
    games: { name: 'Rounds', icon: '🧪', kind: 'sum', hidden: true },
  },
  'globearth': {   // 🌋 ge-r1 — the stats the page sends with saveLevelResult
    quests: { name: 'Earth Waker', icon: '🔥', kind: 'sum', tiers: [3, 10, 30] },
    recordsFound: { name: 'Extreme Explorer', icon: '🏆', kind: 'sum', tiers: [10, 50, 200] },
    landformsSpotted: { name: 'Landform Spotter', icon: '🔍', kind: 'sum', tiers: [10, 50, 200] },
    stamps: { name: 'Field Log', icon: '📔', kind: 'sum', tiers: [10, 30, 59] },
    mountainsMade: { name: 'Plate Pusher', icon: '🏔️', kind: 'sum', tiers: [1, 5, 15] },   // ge-r2 🧪 land table
    timeCranked: { name: 'Time Turner', icon: '⏳', kind: 'sum', tiers: [1, 5, 15] },
    deltasGrown: { name: 'River Guide', icon: '💧', kind: 'sum', tiers: [1, 5, 15] },   // ge-r3 the raindrop ride
    biomesMade: { name: 'Biome Builder', icon: '🌿', kind: 'sum', tiers: [3, 10, 30] },   // ge-r4 the Biome Lab
    daily: { name: 'Rumble Finder', icon: '🌟', kind: 'sum', tiers: [3, 14, 50] },   // ge-r12 the Daily place
    raceWins: { name: 'Flag Racer', icon: '🏁', kind: 'sum', tiers: [1, 5, 20] },   // ge-race1 two players, one globe
    races: { name: 'Races', icon: '🏁', kind: 'sum', hidden: true },
    dailyStreak: { name: 'Days in a row', icon: '🔥', kind: 'max', hidden: true },
    sizes: { name: 'True sizes', icon: '📏', kind: 'sum', hidden: true },
    stars: { name: 'Workshop stars', icon: '⭐', kind: 'sum', hidden: true },
    games: { name: 'Rounds', icon: '🌋', kind: 'sum', hidden: true },
  },
  'glowkeep': {   // 🏮 gk-r0 — the stats the page sends with saveLevelResult (rename them with your game's own)
    caught: { name: 'Glowkeep Catcher', icon: '🏮', kind: 'sum', tiers: [50, 250, 1000] },
    bestStreak: { name: 'Streak Star', icon: '🔥', kind: 'max', tiers: [5, 10, 20] },
    big: { name: 'Big catches', icon: '🌟', kind: 'sum', hidden: true },
    games: { name: 'Rounds', icon: '🏮', kind: 'sum', hidden: true },
  },
  'creatursue': {   // 🔭 cs-r0 — the stats the page sends with saveLevelResult (rename them with your game's own)
    photos: { name: 'Wildlife Photographer', icon: '📷', kind: 'sum', tiers: [20, 100, 400] },   // cs-r5: the names the page really sends (were the starter's caught / streak)
    actionShots: { name: 'Action Shots', icon: '🎬', kind: 'sum', tiers: [5, 25, 100] },
    photoStars: { name: 'Photo stars', icon: '⭐', kind: 'sum', hidden: true },
    games: { name: 'Safari trips', icon: '🔭', kind: 'sum', hidden: true },
  },
  'gridrone': {   // 🛸 gd-r0 — the stats the page sends with saveLevelResult (rename them with your game's own)
    callsRight: { name: 'Spots radioed to HQ', icon: '📻', kind: 'sum', tiers: [25, 250, 1000] },
    bestStreak: { name: 'Right calls in a row', icon: '🔥', kind: 'max', tiers: [5, 10, 20] },
    mapsDone: { name: 'Chart pieces drawn', icon: '🗺️', kind: 'sum', tiers: [3, 15, 50] },
    sosSaved: { name: 'Rafts saved before the rocks', icon: '🆘', kind: 'sum', tiers: [3, 25, 100] },   // gd-r2
    rescues: { name: 'Rescues radioed', icon: '🛟', kind: 'sum', tiers: [3, 25, 100] },   // gd-r5a 🛟 · gd-r5b ⛰️ ⛏️ land + underground too
    notesFound: { name: 'Bottle notes found', icon: '📜', kind: 'sum', tiers: [10, 100, 500] },   // gd-r3a
    huntsDone: { name: "Mira's chests opened", icon: '🎁', kind: 'sum', tiers: [1, 10, 50] },   // gd-r3a
    sealsOpened: { name: 'Game seals cracked', icon: '🔒', kind: 'sum', tiers: [1, 10, 40] },   // gd-r3a
    placesVisited: { name: "Mira's logbook places visited", icon: '📔', kind: 'sum', tiers: [5, 50, 200] },   // gd-r3b1 🧭
    ordersGiven: { name: 'Signal-flag orders given', icon: '🚩', kind: 'sum', tiers: [10, 100, 500] },   // gd-r3b1 🧭
    games: { name: 'Rounds', icon: '🛸', kind: 'sum', hidden: true },
  },
  'typonster': {   // 👾 ty-r0 — the stats the page sends with saveLevelResult (rename them with your game's own)
    keysTyped: { name: 'Keys fed to Qwerty', icon: '⌨️', kind: 'sum', tiers: [500, 5000, 50000] },
    kpmBest: { name: 'Keys a minute', icon: '⚡', kind: 'max', tiers: [50, 100, 200] },
    accBest: { name: 'Best accuracy %', icon: '🎯', kind: 'max', tiers: [90, 95, 100] },
    stationsDone: { name: 'Stations', icon: '📮', kind: 'sum', tiers: [5, 25, 100] },
    perfectLines: { name: 'Perfect lines', icon: '🦗', kind: 'sum', hidden: true },
    games: { name: 'Rounds', icon: '👾', kind: 'sum', hidden: true },
    zipBeaten: { name: 'Zip beaten', icon: '🚁', kind: 'sum', tiers: [1, 10, 50] },   // ty-r4g ⚡ Express wins over Zip the mail drone
    dailyDays: { name: 'Daily stamps', icon: '📮', kind: 'sum', tiers: [5, 30, 100] },   // ty-r4g 🌟 first try of the day
    relays: { name: 'Bell Relays', icon: '🔔', kind: 'sum', tiers: [1, 10, 50] },   // ty-r4g 👥 legs driven in a Bell Relay
    thaiKeys: { name: 'Thai keys', icon: '🇹🇭', kind: 'sum', tiers: [500, 5000, 50000] },   // ty-r4g keys on the 🇹🇭 line
    accHard: { name: 'Accuracy at ⚡+', icon: '🎯', kind: 'max', hidden: true },   // ty-r4g Steady Fingers
    enDone: { name: 'English line done', icon: '🇬🇧', kind: 'max', hidden: true },   // ty-r4g last 🇬🇧 station delivered
    thDone: { name: 'Thai line done', icon: '🇹🇭', kind: 'max', hidden: true },   // ty-r4g last 🇹🇭 station delivered
    storyWords: { name: 'Story words', icon: '✍️', kind: 'sum', tiers: [500, 2000, 10000] },   // ty-r5c words written at the ✍️ Story Desk
    storiesPosted: { name: 'Stories posted', icon: '📮', kind: 'sum', tiers: [1, 5, 20] },   // ty-r5c 📮 Post to Pip
    repliesGot: { name: 'Reply letters', icon: '💌', kind: 'sum', tiers: [1, 5, 20] },   // ty-r5c Postmaster Pip wrote back
  },
  'sortopus': {   // 🐙 sort-b1 — the stats the page sends with saveLevelResult (rename them with your game's own)
    sorted: { name: 'Tidy Tentacle', icon: '🐙', kind: 'sum', tiers: [50, 250, 1000] },   // sort-b1: things put home
    bestStreak: { name: 'Juggle Streak', icon: '🔥', kind: 'max', tiers: [5, 10, 20] },
    trashSaved: { name: 'Sea Keeper', icon: '♻️', kind: 'sum', tiers: [20, 100, 400] },   // trash kept out of the sea (4 Thai bins)
    tableUses: { name: 'Table Planner', icon: '🪵', kind: 'sum', tiers: [10, 50, 200] },
    worldsClean: { name: 'Shop Shiner', icon: '✨', kind: 'sum', hidden: true },
    rulesFound: { name: 'Rule Finder', icon: '💀', kind: 'sum', tiers: [3, 10, 40] },   // sort-b4c: 💀 hidden rules found
    shelvesDone: { name: 'Shelf Star', icon: '🗄️', kind: 'sum', tiers: [5, 25, 100] },   // sort-b4c: 🧺 Match 3 + 🌈 Tidy shelves cleared
    hermyWins: { name: 'Hermy\'s Rival', icon: '🐚', kind: 'sum', tiers: [1, 10, 40] },   // sort-b4a/b4c: wins vs Hermy on 🔦+
    together: { name: 'Eight Arms', icon: '👥', kind: 'sum', tiers: [3, 15, 60] },   // sort-b4b/b4c: 👥 Together rounds
    dailies: { name: 'Tide Keeper', icon: '🍾', kind: 'sum', tiers: [3, 7, 30] },   // sort-b4c: 🍾 daily bottles (first try, cleared)
    games: { name: 'Rounds', icon: '🐙', kind: 'sum', hidden: true },
  },
  'taglight': {   // 💡 tg-r0 — the stats the page sends with saveLevelResult (TaglightEngine result().feats)
    tags: { name: 'Light Tagger', icon: '💡', kind: 'sum', tiers: [10, 60, 250] },
    wins: { name: 'Glow Champ', icon: '🏆', kind: 'sum', tiers: [1, 10, 40] },
    splash: { name: 'Jar Splasher', icon: '💥', kind: 'sum', tiers: [1, 10, 40] },
    snow: { name: 'Over the Wall', icon: '❄️', kind: 'sum', tiers: [1, 10, 40] },
    flawless: { name: 'Never Dimmed', icon: '✨', kind: 'sum', hidden: true },
    matches: { name: 'Matches', icon: '⚔️', kind: 'sum', hidden: true },
  },
  'flingbow': {   // 🏹 fl-c3b — 🎯 Target stats (FlingdomEngine.bowFeats)
    bowAvg: { name: 'Best average', icon: '🎯', kind: 'max', tiers: [5, 7, 8.5] },
    bullseyes: { name: 'Tens', icon: '🔟', kind: 'sum', tiers: [10, 60, 250] },
    xs: { name: 'X hits', icon: '❌', kind: 'sum', tiers: [3, 20, 80] },
    arrows: { name: 'Arrows', icon: '🏹', kind: 'sum', hidden: true },
    games: { name: 'Rounds', icon: '🏹', kind: 'sum', hidden: true },
    gold50: { name: 'Golds at 50 m', icon: '🥇', kind: 'sum', hidden: true },   // 🏹 fl-c4a Bow Rack ways (BowRack)
    goldEnds: { name: 'All-gold ends', icon: '🌟', kind: 'sum', hidden: true },
    homingRings: { name: 'Sky rings', icon: '🧭', kind: 'sum', tiers: [10, 60, 250] },   // 🧭 fl-c4a Homing (FlingdomEngine.homeFeats)
    homingClean: { name: 'Clean flights', icon: '💫', kind: 'sum', tiers: [1, 10, 40] },
    homeCleanHard: { name: 'Clean flights 🔦+', icon: '🏰', kind: 'sum', hidden: true },   // 🏰 Ballista way
    homeAvg: { name: 'Best homing average', icon: '🧭', kind: 'max', hidden: true },
    kyudoHits: { name: 'Kyudo hits', icon: '🎌', kind: 'sum', tiers: [4, 30, 120] },   // 🎌 fl-c4b Kyudo (FlingdomEngine.kyuFeats)
    kyudoCalm: { name: 'Best calm', icon: '🍃', kind: 'max', tiers: [60, 80, 95] },
    kaichu: { name: 'Kaichū (all 4 hit)', icon: '◯', kind: 'sum', tiers: [1, 5, 20] },
    mountedHits: { name: 'Horse Archer', icon: '🐎', kind: 'sum', tiers: [5, 40, 150] },   // 🐎 fl-c4c Ride Range (FlingdomEngine.rideFeats)
    mountedClean: { name: 'Clean runs', icon: '💫', kind: 'sum', tiers: [1, 10, 40] },
    mountedGolds: { name: 'Golds from the saddle', icon: '🌟', kind: 'sum', tiers: [1, 10, 50] },
    rideAvg: { name: 'Best ride average', icon: '🐎', kind: 'max', hidden: true },
  },
  'nogshot': {   // ⛳ nog-r1 — the stats the page sends with saveLevelResult (rename them with your game's own)
    holes: { name: 'Holes played', icon: '⛳', kind: 'sum', tiers: [5, 25, 100] },
    pars: { name: 'Par or better', icon: '🏌️', kind: 'sum', tiers: [3, 15, 50] },
    birdies: { name: 'Birdie hunter', icon: '🐦', kind: 'sum', tiers: [1, 5, 20] },
    longPutt: { name: 'Long putt', icon: '🕳️', kind: 'max', tiers: [3, 6, 10] },
    bestSwings: { name: 'Pure swings', icon: '⭐', kind: 'sum', tiers: [5, 25, 100] },
    aces: { name: 'Hole in one', icon: '🎯', kind: 'sum', hidden: true },
    eagles: { name: 'Eagle eye', icon: '🦅', kind: 'sum', tiers: [1, 5, 15] },   // ⛳ nog-r2a (par 4 / 5: two under par)
    loops: { name: 'Meadow Loops', icon: '🚩', kind: 'sum', tiers: [1, 5, 20] },   // ⛳ nog-r2a (9-hole rounds finished)
    daily: { name: 'Daily holes', icon: '🌟', kind: 'sum', tiers: [3, 15, 50] },   // ⛳ nog-r3d (Nog's board: first try of the day)
    dailyStreak: { name: 'Daily streak', icon: '🔥', kind: 'max', tiers: [3, 7, 30] },   // ⛳ nog-r3d (days in a row on Nog's board)
    rangeBest: { name: 'Range basket', icon: '🎯', kind: 'max', tiers: [150, 300, 500] },   // ⛳ nog-r4a (best points per 10 balls on Nog's hay field)
    rangeHearts: { name: 'Golden eggs', icon: '🥚', kind: 'sum', tiers: [5, 30, 120] },   // ⛳ nog-r4a (balls stopped in a ring's ⭐ heart)
    knotCalls: { name: 'Nog’s calls', icon: '🔔', kind: 'sum', tiers: [3, 15, 60] },   // ⛳ nog-r4a (landed in the ring Nog called)
    swipeShoos: { name: 'Swipe shooed', icon: '🐾', kind: 'sum', tiers: [1, 10, 25] },   // ⛳ nog-r5a (tapped 🦝 Swipe off a resting ball, ⚡ Hard+)
    swipeBeaten: { name: 'Flags back from Swipe', icon: '🚩', kind: 'max', tiers: [1, 4, 7] },   // ⛳ nog-r5b (beat 🦝 Swipe on his hole: one flag per world, 7 in all)
    cupWins: { name: 'Golden Tees', icon: '🏆', kind: 'sum', tiers: [1, 3, 10] },   // ⛳ nog-cup1 (won Nog's Tournament)
    cupPodiums: { name: 'On the podium', icon: '🥉', kind: 'sum', tiers: [1, 5, 15] },   // ⛳ nog-cup1 (first, second or third)
    curlGoals: { name: 'Curl goals', icon: '🌀', kind: 'sum', tiers: [1, 10, 30] },   // ⛳ nog-r6b (⚽ Sports Day Kick: a bending kick straight into the barrel)
    kickWins: { name: 'Sports Day rosettes', icon: '🎀', kind: 'sum', tiers: [1, 5, 20] },   // ⛳ nog-r6b (par or better over 3 or 9 kick holes)
    discAces: { name: 'Pie tin aces', icon: '🥧', kind: 'sum', tiers: [1, 5, 15] },   // ⛳ nog-r6a (🥏 Nog's Orchard: a pie tin in the chains from the tee)
    powerShots: { name: 'Power Shots', icon: '💥', kind: 'sum', tiers: [1, 10, 40] },   // ⛳ nog-r2b (a Perfect release at ≥ 110 % 🔥)
    backspinGreens: { name: 'Backspin stopper', icon: '🌀', kind: 'sum', tiers: [1, 10, 40] },   // ⛳ nog-r2b (⬇️ backspin shot landing on the green)
    pondHops: { name: 'Pond Hopper', icon: '🦆', kind: 'sum', tiers: [1, 10, 40] },   // ⛳ nog-h3 (6 m or more of water under the ball, and it lands dry)
    braveWays: { name: 'Brave Way', icon: '🔥', kind: 'sum', tiers: [1, 5, 20] },   // ⛳ nog-h3 (one shot along the red line on Nog's map)
    goldApples: { name: 'Golden Apple', icon: '🍎', kind: 'sum', tiers: [1, 5, 20] },   // ⛳ nog-h3 (hit the golden apple)
    cowBonks: { name: 'Cow Bonk', icon: '🐄', kind: 'sum', tiers: [1, 5, 20] },   // ⛳ nog-h3 (the ball met a cow)
  },
  'flingsiege': {   // 🏰 fl-s1b Siege Lab stats (FlingdomEngine.siegeFeats)
    labJobs: { name: 'Siege Scientist jobs', icon: '🧪', kind: 'sum', tiers: [3, 30, 120] },
    goodGuesses: { name: 'Close guesses', icon: '🚩', kind: 'sum', tiers: [1, 10, 30] },
    farthestTreb: { name: 'Farthest trebuchet', icon: '🏰', kind: 'max', tiers: [80, 140, 200] },
    siegeAvg: { name: 'Jobs done share', icon: '🧪', kind: 'max', hidden: true },
    wallWaves: { name: 'Waves held', icon: '🛡️', kind: 'sum', tiers: [4, 40, 150] },   // 🛡️ fl-s3a Hold the Wall (FlingdomWall R.feats)
    enginesStopped: { name: 'Wall Keeper', icon: '🏰', kind: 'sum', tiers: [10, 40, 100] },
    movingHits: { name: 'Lead Master', icon: '🎯', kind: 'sum', tiers: [5, 20, 50] },
    wallClean: { name: 'Nobody touched the wall', icon: '✨', kind: 'sum', tiers: [1, 5, 20] },
    flagsTaken: { name: 'Flags taken', icon: '🚩', kind: 'sum', tiers: [3, 30, 120] },   // ⚔️ fl-s4a Take the Wall (FlingdomTake R.feats)
    castlesTaken: { name: 'Castles taken', icon: '🏰', kind: 'sum', tiers: [1, 10, 40] },
    throwersAsleep: { name: 'Pie throwers asleep', icon: '🥧', kind: 'sum', tiers: [5, 40, 150] },
    noWrongSize: { name: 'Right size every time', icon: '📏', kind: 'sum', tiers: [1, 5, 20] },
    games: { name: 'Lab runs', icon: '🧪', kind: 'sum', hidden: true },
  },
  'flingdom': {   // 🎯 fl-c2 — the stats the page sends with saveLevelResult (rename them with your game's own)
    javBest: { name: 'Javelin', icon: '🗡️', kind: 'max', tiers: [15, 28, 39] },
    perfects: { name: 'Perfect Form', icon: '⭐', kind: 'sum', tiers: [20, 100, 400] },
    games: { name: 'Rounds', icon: '🎯', kind: 'sum', hidden: true },
    over20: { name: 'Past 20 m', icon: '🎋', kind: 'sum', hidden: true },   // fl-j2 🗡️ javelin skin unlocks (JavSkins)
    over30: { name: 'Past 30 m', icon: '🚀', kind: 'sum', hidden: true },
    stars3: { name: 'Gold form', icon: '🥇', kind: 'sum', hidden: true },
    win4: { name: '4-player wins', icon: '🏰', kind: 'sum', hidden: true },
    shotBest: { name: 'Shot put', icon: '⚫', kind: 'max', tiers: [5, 8.5, 11.5] },   // 🎯 fl-c3a
    hammerBest: { name: 'Hammer', icon: '🔨', kind: 'max', tiers: [16, 30, 42] },
    discBest: { name: 'Discus', icon: '🥏', kind: 'max', tiers: [12, 22, 31] },
    fourBest: { name: 'Fling Four', icon: '🏅', kind: 'max', tiers: [1500, 2500, 3500] },
    tangent: { name: 'On the tangent', icon: '🔨', kind: 'sum', hidden: true },
    daily: { name: 'Bridge Builder', icon: '🌉', kind: 'sum', tiers: [3, 20, 100] },   // 🌟 fl-d1 (daily throws + daily ends, Code.gs saveFlingDaily)
    dailyStreak: { name: 'Daily Streak', icon: '🔥', kind: 'max', unit: 'days', tiers: [3, 7, 30] },
    dthrow: { name: 'Daily throws', icon: '🌟', kind: 'sum', hidden: true },
    dend: { name: 'Daily ends', icon: '🎯', kind: 'sum', hidden: true },
  },
  'dashboree': {   // 🎉 db-r0a — the stats the page sends with saveLevelResult (rename them with your game's own)
    stationsWon: { name: 'Station Winner', icon: '🏅', kind: 'sum', tiers: [5, 25, 100] },
    runsWon: { name: 'Party Winner', icon: '🏆', kind: 'sum', tiers: [1, 10, 40] },
    perfectStations: { name: 'Perfect Station', icon: '⭐', kind: 'sum', tiers: [3, 15, 50] },
    falls: { name: 'Falls', icon: '🫧', kind: 'sum', hidden: true },
    games: { name: 'Rounds', icon: '🎉', kind: 'sum', hidden: true },
  },
  'boxstery': {   // 🗝️ pb-r0 — the stats the page sends with saveLevelResult (rename them with your game's own)
    locksOpened: { name: 'Lockpick', icon: '🗝️', kind: 'sum', tiers: [50, 250, 1000] },
    boxesOpened: { name: 'Box Opener', icon: '🎁', kind: 'sum', tiers: [5, 25, 100] },
    noHintBoxes: { name: 'Box Whisperer', icon: '🧠', kind: 'sum', tiers: [3, 15, 50] },
    stepsDone: { name: 'Clicks + turns', icon: '⚙️', kind: 'sum', hidden: true },
    games: { name: 'Rounds', icon: '🗝️', kind: 'sum', hidden: true },
    daily: { name: 'Morning parcels', icon: '📬', kind: 'sum', tiers: [3, 15, 50] },   // 🧩 pb-r4a Tock's morning parcel (first finish of the day)
    dailyStreak: { name: 'Parcel streak', icon: '🔥', kind: 'max', tiers: [3, 7, 21] },
    teamBoxes: { name: 'Bench team', icon: '🤝', kind: 'sum', tiers: [3, 15, 50] },   // 👥 pb-r4a Pass & Play
    raceWins: { name: 'Fastest at the bench', icon: '🏁', kind: 'sum', tiers: [1, 10, 30] },
  },
  'paintpult': {   // 🏝️ paintpult-r0 — the stats Paintpult sends with saveLevelResult
    hits: { name: 'Paint Splats', icon: '🎨', kind: 'sum', tiers: [50, 250, 1000] },
    painted: { name: 'Pieces Painted', icon: '🏰', kind: 'sum', tiers: [20, 100, 400] },
    bestStreak: { name: 'Hit Streak', icon: '🔥', kind: 'max', tiers: [4, 7, 12] },
    bestAcc: { name: 'Sharp Aim', icon: '🎯', kind: 'max', unit: '%', tiers: [50, 65, 80] },
    games: { name: 'Battles', icon: '🏝️', kind: 'sum', hidden: true },
    powers: { name: 'Power Balls', icon: '🎇', kind: 'sum', tiers: [5, 25, 100] },   // pp-r1
    flawless: { name: 'Island Defender', icon: '🛡️', kind: 'sum', tiers: [3, 10, 30] },   // pp-r1: wins with none of your pieces painted
    ffaWins: { name: 'Last Island Standing', icon: '👥', kind: 'sum', tiers: [3, 10, 30] },   // pp-r1
    puzzles: { name: 'Paint Puzzles', icon: '🧩', kind: 'sum', tiers: [5, 25, 100] },   // pp-r1
    daily: { name: 'Daily Puzzles', icon: '🌟', kind: 'sum', hidden: true },   // pp-r1
    bookPages: { name: 'Book Pages', icon: '📖', kind: 'sum', tiers: [12, 36, 72] },   // pp-r3b: Puzzle Book pages solved (first time each)
    books: { name: 'Books Finished', icon: '🏅', kind: 'sum', hidden: true },   // pp-r3b: a whole book of 12 pages
  },
  'crackaword': {   // 🔐 cw-r0 — the stats the page sends with saveLevelResult (rename them with your game's own)
    cracked: { name: 'Vaults Cracked', icon: '🔐', kind: 'sum', tiers: [10, 50, 200] },
    bestStreak: { name: 'Crack Streak', icon: '🔥', kind: 'max', tiers: [3, 7, 15] },
    fewest: { name: 'Fewest Tries', icon: '🎯', kind: 'min', tiers: [4, 3, 2] },
    reveals: { name: 'Letters peeked', icon: '💡', kind: 'sum', hidden: true },
    games: { name: 'Vaults tried', icon: '🔐', kind: 'sum', hidden: true },
    dailyStreak: { name: 'Daily Streak', icon: '🌟', kind: 'max', unit: 'days', tiers: [3, 7, 30] },   // 🔐 cw-r3c (worked out by Code.gs cwDaily_)
    rushBest: { name: 'Rush Best', icon: '⚡', kind: 'max', unit: 'vaults', tiers: [3, 6, 10] },   // cw-r3c ⚡ vaults in one Vault Rush
    chaseDoors: { name: 'Doors in One Chase', icon: '🚪', kind: 'max', unit: 'doors', tiers: [3, 5, 15] },   // cw-r3c 🏦 doors opened in one chase
    daily: { name: 'Daily Vaults', icon: '🌟', kind: 'sum', hidden: true },   // cw-r3c
    chases: { name: 'Chases', icon: '🏦', kind: 'sum', hidden: true },   // cw-r3c
    rushes: { name: 'Rushes', icon: '⚡', kind: 'sum', hidden: true },   // cw-r3c
    doubleWins: { name: 'Double Vaults opened', icon: '🗝️', kind: 'sum', hidden: true },   // cw-r3c
    codes: { name: 'Codes set', icon: '👥', kind: 'sum', hidden: true },   // cw-r3c
  },
  'imaword': {   // 🖼️ iw-r1 — the stats ImaWord sends with saveLevelResult
    words: { name: 'Word Maker', icon: '🖼️', kind: 'sum', tiers: [25, 100, 400] },
    streak: { name: 'No-hint streak', icon: '🔥', kind: 'max', tiers: [3, 8, 15] },
    hints: { name: 'Hints used', icon: '💡', kind: 'sum', hidden: true },
    games: { name: 'Runs', icon: '🖼️', kind: 'sum', hidden: true },
    chain: { name: 'Chain Champ', icon: '🔗', kind: 'max', unit: 'words', tiers: [3, 5, 7] },   // 🖼️ iw-r3 🔗 longest Word Chain
    daily: { name: 'Daily Words', icon: '🌟', kind: 'sum', tiers: [3, 10, 30] },   // 🖼️ iw-r3 🌟 Daily ImaWord days
    inventions: { name: 'Inventions', icon: '✏️', kind: 'sum', tiers: [1, 10, 30] },   // 🖼️ iw-r3 ✏️ Inventor Lab
    sprint: { name: 'Minute Master', icon: '⏱️', kind: 'max', unit: 'pictures', tiers: [3, 6, 10] },   // ⏱️ iw-sp1 most pictures in one minute
  },
  'spellspin': {   // 🌀 ss-r0 — what the page sends with saveLevelResult
    words: { name: 'Words Spelled', icon: '📖', kind: 'sum', tiers: [50, 300, 1500] },
    bonus: { name: 'Bonus Words', icon: '✨', kind: 'sum', tiers: [20, 100, 500] },
    longest: { name: 'Longest Word', icon: '🔤', kind: 'max', unit: 'letters', tiers: [5, 6, 7] },
    starword: { name: 'Star Words', icon: '⭐', kind: 'sum', tiers: [1, 10, 50] },
    hints: { name: 'Hints used', icon: '💡', kind: 'sum', hidden: true },
    games: { name: 'Puzzles', icon: '🌀', kind: 'sum', hidden: true },
    storm: { name: 'Best Storm', icon: '⚡', kind: 'max', unit: 'points', tiers: [20, 60, 120] },   // 🌀 ss-r3d ⚡ Spell Storm score · ss-r4 tiers + ⚡ Storm Chaser
    stops: { name: 'Journey Stops', icon: '🗺️', kind: 'max', unit: 'stop', tiers: [25, 75, 150] },   // 🌀 ss-r4 (the page sends it on a cleared stop since ss-r2)
    streak: { name: 'Best Streak', icon: '🔥', kind: 'max', unit: 'words', tiers: [3, 6, 10] },   // 🌀 ss-r4 ⚡ Storm 🔥 words in a row
    whole: { name: 'Whole-wheel Words', icon: '🌀', kind: 'sum', tiers: [1, 10, 50] },   // 🌀 ss-r4 ⚡ Storm word with every letter
    wins: { name: 'Wins against the family', icon: '🥇', kind: 'sum', hidden: true },   // 🌀 ss-r4 👥 1st place (🥇 Family Champ)
    daily: { name: 'Daily Spells', icon: '🌟', kind: 'sum', hidden: true },   // 🌀 ss-r4 🌟 Daily Spell cleared, once a day (🌟 Daily Speller)
  },
  'closecret': {   // 🌡️ cc-r0 — the stats the page sends with saveLevelResult (rename them with your game's own)
    found: { name: 'Secrets Found', icon: '🌡️', kind: 'sum', tiers: [10, 50, 200] },
    fewest: { name: 'Fewest Guesses', icon: '🎯', kind: 'min', tiers: [20, 10, 5] },
    guesses: { name: 'Words guessed', icon: '🔤', kind: 'sum', hidden: true },
    hints: { name: 'Hints used', icon: '💡', kind: 'sum', hidden: true },
    games: { name: 'Rounds', icon: '🌡️', kind: 'sum', hidden: true },
    daily: { name: 'Daily Secrets', icon: '🌟', kind: 'sum', tiers: [3, 10, 30] },   // 🌡️ cc-r5 🌟 found, once a day
    dailyStreak: { name: 'Daily Streak', icon: '🔥', kind: 'max', unit: 'days', tiers: [3, 7, 30] },   // 🌡️ cc-r5 (days in a row — Code.gs ccData_ gives the page the run so far)
    speed: { name: 'Fewest Guesses best', icon: '⚡', kind: 'min', unit: 'words', tiers: [15, 8, 5] },   // 🌡️ cc-r5 ⚡ Fewest Guesses mode
    hid: { name: 'Secrets hidden', icon: '🕵️', kind: 'sum', hidden: true },   // 🌡️ cc-r6 🕵️ Hide a Secret (the hider, saveFeats)
    hidFound: { name: 'Hidden secrets found', icon: '🕵️', kind: 'sum', tiers: [3, 10, 30] },   // 🌡️ cc-r6 the family found the hider's word
  },
  'gopalm': {   // ⚫⚪ gp-r0 — the stats the page sends with saveLevelResult (rename them with your game's own)
    captured: { name: 'Stone Palmer', icon: '🎩', kind: 'sum', tiers: [50, 250, 1000] },
    bigCapture: { name: 'Big Palm', icon: '🪄', kind: 'max', tiers: [3, 6, 10] },
    land: { name: 'Land Lord', icon: '🏝️', kind: 'max', tiers: [15, 40, 120] },
    wins: { name: 'Wins', icon: '🏆', kind: 'sum', hidden: true },
    games: { name: 'Games', icon: '⚫⚪', kind: 'sum', hidden: true },
    hiddenGames: { name: 'Hidden Stone games', icon: '🫣', kind: 'sum', hidden: true },   // ⚫⚪ gp-r3 🎩 Magic Show (feats only — never the level records)
    cardGames: { name: 'Trick Cards games', icon: '🃏', kind: 'sum', hidden: true },   // gp-r3
    reveals: { name: 'Ta-da Finder', icon: '🫣', kind: 'sum', tiers: [5, 25, 100] },   // gp-r3 hidden stones found
    tricks: { name: 'Trick Master', icon: '🃏', kind: 'sum', tiers: [10, 50, 200] },   // gp-r3 trick cards played
    magicWins: { name: 'Magic Show wins', icon: '🎩', kind: 'sum', tiers: [3, 15, 50] },   // gp-r3
    pairGames: { name: 'Pair Go games', icon: '👨‍👩‍👧', kind: 'sum', hidden: true },   // ⚫⚪ gp-r4 👨‍👩‍👧 Pair Go (feats only — never the level records)
    pairWins: { name: 'Team wins', icon: '🤝', kind: 'sum', tiers: [3, 15, 50] },   // gp-r4
    trickGames: { name: 'Magic Tricks tries', icon: '🧩', kind: 'sum', hidden: true },   // ⚫⚪ gp-r5 🧩 puzzles (feats only — never the level records)
    puzzles: { name: 'Puzzle Magician', icon: '🧩', kind: 'sum', tiers: [6, 18, 36] },   // gp-r5 tricks solved (each trick counts once)
    dailyTricks: { name: 'Daily Trick', icon: '🌟', kind: 'sum', tiers: [3, 10, 30] },   // gp-r5 🌟 daily tricks solved
    blitzGames: { name: 'Blitz games', icon: '⏱️', kind: 'sum', hidden: true },   // ⚫⚪ gp-r6 ⏱️ (feats only — never the level records)
    blitzWins: { name: 'Blitz wins', icon: '⚡', kind: 'sum', tiers: [3, 15, 50] },   // gp-r6
  },
  'avatarealm': {   // 🏰⚔️ AvataRealm (ar-r1c)
    games: { name: 'AvataRealm battles played', icon: '🎮', kind: 'sum', hidden: true },
    wins: { name: 'Realm battles won', icon: '🏆', kind: 'sum', tiers: [3, 25, 100] },
    units: { name: 'Minivatars trained', icon: '👥', kind: 'sum', tiers: [50, 500, 3000] },
    buildings: { name: 'Town buildings built', icon: '🏘️', kind: 'sum', tiers: [20, 200, 1000] },
    counterHits: { name: 'Counter-wheel hits', icon: '⚡', kind: 'sum', tiers: [50, 500, 3000] },
    squads: { name: 'Squads formed', icon: '🚩', kind: 'sum', tiers: [10, 100, 500] },
    winsRaptor: { name: 'Wins as 🦖 Raptor Ridge', icon: '🦖', kind: 'sum', tiers: [3, 25, 100] },   // 👑 ar-r2-6b: wins AS each side (titles) + hardest level won AS each side (the 👑 Realm Leaders ways)
    winsBolt: { name: 'Wins as 🤖 Bolt Works', icon: '🤖', kind: 'sum', tiers: [3, 25, 100] },
    winsKitchen: { name: 'Wins as 🍳 Kitchen Crew', icon: '🍳', kind: 'sum', tiers: [3, 25, 100] },
    winsHorde: { name: 'Wins as 🍽️ Hungry Horde', icon: '🍽️', kind: 'sum', tiers: [3, 25, 100] },
    topRaptor: { name: 'Hardest win as 🦖', icon: '🦖', kind: 'max', hidden: true },
    topBolt: { name: 'Hardest win as 🤖', icon: '🤖', kind: 'max', hidden: true },
    topKitchen: { name: 'Hardest win as 🍳', icon: '🍳', kind: 'max', hidden: true },
    topHorde: { name: 'Hardest win as 🍽️', icon: '🍽️', kind: 'max', hidden: true },
    shrines: { name: 'Star shrines taken', icon: '⭐', kind: 'sum', tiers: [10, 100, 500] },
    skills: { name: 'Hero skills cast', icon: '👑', kind: 'sum', tiers: [20, 200, 1000] },
    walls: { name: 'Wall pieces built', icon: '🧱', kind: 'sum', tiers: [20, 200, 1000] },
    wonders: { name: 'Wonders lit', icon: '🌌', kind: 'sum', tiers: [5, 50, 200] },
  },
  'td-farmer': {   // 👨‍🌾 TD-Stories · Farmer Delusion (fd-1)
    games: { name: 'Farmer Delusion chapters played', icon: '🎮', kind: 'sum', hidden: true },
    quits: { name: 'Collectors who gave up', icon: '😭', kind: 'sum', tiers: [50, 500, 3000] },
    waves: { name: 'Farm waves held', icon: '🌊', kind: 'sum', tiers: [10, 100, 500] },
    perfect: { name: 'Perfect farm waves (no 🎃 lost)', icon: '✨', kind: 'sum', tiers: [10, 100, 400] },
    plants: { name: 'Maze plants planted', icon: '🍄', kind: 'sum', tiers: [50, 500, 3000] },
    grows: { name: 'Plants grown a stage', icon: '🌱', kind: 'sum', tiers: [20, 200, 1000] },
    steps: { name: 'Longest maze walk', icon: '👣', kind: 'max', unit: 'steps', tiers: [40, 80, 140] },
    evolves: { name: 'Farm hero evolutions', icon: '⭐', kind: 'sum', tiers: [2, 20, 100] },
    ultimates: { name: 'Farm ultimates unlocked', icon: '☄️', kind: 'sum', tiers: [1, 10, 50] },
    combos: { name: 'Farm combo skills found', icon: '🤝', kind: 'sum', tiers: [1, 10, 40] },
    casts: { name: 'Farm skills used', icon: '🪄', kind: 'sum', hidden: true },
    chapters: { name: 'Farm chapters done', icon: '📔', kind: 'max', tiers: [1, 2, 6] },
  },
  'td-coral': {   // 🐙 TD-Stories · Coral Keeper (cp-1a)
    games: { name: 'Coral Keeper chapters played', icon: '🎮', kind: 'sum', hidden: true },
    quits: { name: 'Trash-bots washed clean', icon: '♻️', kind: 'sum', tiers: [50, 500, 3000] },
    waves: { name: 'Reef waves held', icon: '🌊', kind: 'sum', tiers: [10, 100, 500] },
    perfect: { name: 'Perfect reef waves (no 🐠 lost)', icon: '✨', kind: 'sum', tiers: [10, 100, 400] },
    plants: { name: 'Corals grown on the rocks', icon: '🪸', kind: 'sum', tiers: [50, 500, 3000] },
    grows: { name: 'Corals grown a stage', icon: '🫧', kind: 'sum', tiers: [20, 200, 1000] },
    evolves: { name: 'Reef hero evolutions', icon: '⭐', kind: 'sum', tiers: [2, 20, 100] },
    ultimates: { name: 'Reef ultimates unlocked', icon: '☄️', kind: 'sum', tiers: [1, 10, 50] },
    combos: { name: 'Reef combo skills found', icon: '🤝', kind: 'sum', tiers: [1, 10, 40] },
    casts: { name: 'Reef skills used', icon: '🪄', kind: 'sum', hidden: true },
    chapters: { name: 'Reef chapters done', icon: '📔', kind: 'max', tiers: [1, 2, 6] },
  },
  'td-night': {   // 🐱 TD-Stories · Night Market Guardian (nm-1a)
    games: { name: 'Night Market chapters played', icon: '🎮', kind: 'sum', hidden: true },
    quits: { name: 'Hungry ghosts fed until full', icon: '😋', kind: 'sum', tiers: [50, 500, 3000] },
    waves: { name: 'Night waves fed', icon: '🌙', kind: 'sum', tiers: [10, 100, 500] },
    counts: { name: 'Change counted right', icon: '🐾', kind: 'sum', tiers: [3, 30, 150] },
    perfect: { name: 'Perfect night waves (no 🍲 lost)', icon: '✨', kind: 'sum', tiers: [10, 100, 400] },
    plants: { name: 'Stalls set up', icon: '🧺', kind: 'sum', tiers: [50, 500, 3000] },
    grows: { name: 'Stalls made bigger', icon: '🏮', kind: 'sum', tiers: [20, 200, 1000] },
    evolves: { name: 'Market hero evolutions', icon: '⭐', kind: 'sum', tiers: [2, 20, 100] },
    ultimates: { name: 'Market ultimates unlocked', icon: '🎆', kind: 'sum', tiers: [1, 10, 50] },
    combos: { name: 'Market combo skills found', icon: '🛺', kind: 'sum', tiers: [1, 10, 40] },
    casts: { name: 'Market skills used', icon: '🪄', kind: 'sum', hidden: true },
    chapters: { name: 'Market chapters done', icon: '📒', kind: 'max', tiers: [1, 2, 6] },
  },
  'td-draprincess': {   // 🏰 TD-Stories · 🐉👑 Dra-Princess Diary (td-1)
    games: { name: 'Dra-Princess chapters played', icon: '🎮', kind: 'sum', hidden: true },
    bonks: { name: 'Suitors bonked away', icon: '💫', kind: 'sum', tiers: [50, 500, 3000] },
    waves: { name: 'Waves held back', icon: '🌊', kind: 'sum', tiers: [10, 100, 500] },
    perfect: { name: 'Perfect waves (no ❤️ lost)', icon: '✨', kind: 'sum', tiers: [10, 100, 400] },
    evolves: { name: 'Hero evolutions', icon: '⭐', kind: 'sum', tiers: [2, 20, 100] },
    ultimates: { name: 'Ultimates unlocked', icon: '☄️', kind: 'sum', tiers: [1, 10, 50] },
    combos: { name: 'Combo skills found', icon: '🤝', kind: 'sum', tiers: [1, 10, 40] },
    casts: { name: 'Skills used', icon: '🪄', kind: 'sum', hidden: true },
    chapters: { name: 'Diary chapters done', icon: '📔', kind: 'max', tiers: [1, 2, 6] },
  },
  'artifactory': {
    games: { name: 'Artifactory sessions', icon: '🎮', kind: 'sum', hidden: true },
    made: { name: 'Things made', icon: '🏭', kind: 'sum', tiers: [5, 25, 100] },
    lathe: { name: 'Turned on the lathe', icon: '🌀', kind: 'sum', tiers: [3, 20, 80] },
    finish: { name: 'Finishes (paint, varnish, engrave)', icon: '🎨', kind: 'sum', tiers: [3, 20, 80] },
    stone: { name: 'Stones polished', icon: '🪨', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    stories: { name: 'Stories written', icon: '📝', kind: 'sum', tiers: [3, 20, 80] },
    bpPages: { name: 'Blueprint pages stamped', icon: '🏅', kind: 'sum', tiers: [1, 5, 15] },
    bpDaily: { name: 'Blueprints of the Day', icon: '📅', kind: 'sum', tiers: [3, 20, 80] },
    bpCopied: { name: 'Family copied your blueprints', icon: '👪', kind: 'sum', tiers: [1, 10, 40] },
    bpShared: { name: 'Family blueprints shared', icon: '📐', kind: 'sum', tiers: [1, 5, 20] },
    repairs: { name: 'Things repaired', icon: '🔧', kind: 'sum', tiers: [1, 10, 40] },
    tests: { name: 'Things tested', icon: '🧲', kind: 'sum', tiers: [3, 20, 80] },
    breaks: { name: 'Broken in a test', icon: '💥', kind: 'sum', hidden: true },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    drops: { name: 'Game drops collected', icon: '🎁', kind: 'sum', tiers: [10, 100, 500] },
    remixed: { name: 'Remixed by the family', icon: '🔁', kind: 'sum', tiers: [1, 10, 40] },
    votes: { name: 'Design Show votes given', icon: '🗳️', kind: 'sum', tiers: [3, 20, 80] },
    whittle: { name: 'Things whittled', icon: '🔪', kind: 'sum', tiers: [3, 20, 80] },
    print: { name: '3D prints', icon: '🖨️', kind: 'sum', tiers: [3, 20, 80] },
    nature: { name: 'Nature crafts', icon: '🌿', kind: 'sum', tiers: [3, 20, 80] },
    lab: { name: 'Lab batches', icon: '🧪', kind: 'sum', tiers: [3, 20, 80] },
    recycled: { name: 'Things recycled', icon: '♻️', kind: 'sum', tiers: [1, 10, 40] },
    team: { name: 'Team projects', icon: '🤝', kind: 'sum', tiers: [1, 10, 40] },
    planer: { name: 'Planks planed', icon: '🪚', kind: 'sum', tiers: [3, 20, 80] },
    weld: { name: 'Welds', icon: '🔥', kind: 'sum', tiers: [3, 20, 80] },
    forge: { name: 'Forged', icon: '⚒️', kind: 'sum', tiers: [3, 20, 80] },
    pottery: { name: 'Pots fired', icon: '🏺', kind: 'sum', tiers: [3, 20, 80] },
    sew: { name: 'Woven + sewn', icon: '🧵', kind: 'sum', tiers: [3, 20, 80] },
    light: { name: 'Circuits lit', icon: '🔌', kind: 'sum', tiers: [3, 20, 80] },
    glows: { name: 'Things that glow', icon: '💡', kind: 'sum', tiers: [1, 10, 40] },
    gems: { name: 'Gems cut', icon: '💎', kind: 'sum', tiers: [3, 10, 50] },
    engraved: { name: 'Names engraved', icon: '✍️', kind: 'sum', tiers: [1, 10, 40] },
    blueprints: { name: 'Blueprint challenges', icon: '📐', kind: 'sum', tiers: [3, 20, 80] },
    perfect: { name: 'Perfect blueprints (3 ⭐)', icon: '⭐', kind: 'sum', tiers: [1, 10, 40] },
    latheStars: { name: 'Perfect lathe blueprints', icon: '🌀', kind: 'sum', hidden: true },
    stoneStars: { name: 'Perfect gem blueprints', icon: '💎', kind: 'sum', hidden: true },
    remixes: { name: 'Remixes', icon: '✨', kind: 'sum', tiers: [1, 10, 40] },
    gifts: { name: 'Materials given', icon: '🎁', kind: 'sum', tiers: [3, 30, 150] },
    shared: { name: 'Shared on the family shelf', icon: '🧺', kind: 'sum', tiers: [3, 30, 150] },
    team: { name: 'Team projects', icon: '🤝', kind: 'sum', tiers: [1, 10, 40] },
    matsMade: { name: 'Materials made in the lab', icon: '🧪', kind: 'sum', tiers: [3, 30, 150] },
    showStars: { name: 'Best Design Show stars', icon: '🎭', kind: 'max', tiers: [3, 8, 15] },
    daily: { name: 'Daily deliveries', icon: '📦', kind: 'sum', hidden: true },
  },
  'georead': {
    games: { name: 'GeoRead games', icon: '🎮', kind: 'sum', hidden: true },
    sounds: { name: 'Letter sounds found', icon: '🔊', kind: 'max', tiers: [10, 25, 45], unit: 'sounds' },
    blends: { name: 'Words blended', icon: '💥', kind: 'sum', tiers: [10, 100, 500] },
    built: { name: 'Words built', icon: '🧱', kind: 'sum', tiers: [10, 100, 500] },
    perfects: { name: 'Perfect rounds', icon: '⭐', kind: 'sum', tiers: [20, 200, 1000] },
    magic: { name: 'Magic e words', icon: '✨', kind: 'sum', tiers: [5, 30, 100] },
    found: { name: 'Sounds picked by ear', icon: '👂', kind: 'sum', tiers: [10, 100, 400], hidden: true },
    chapters: { name: 'Alphabet Road chapters', icon: '🗺️', kind: 'max', tiers: [1, 3, 6], unit: 'chapters' },
    rhymes: { name: 'Rhymes found', icon: '🔁', kind: 'sum', tiers: [10, 100, 400] },
    sight: { name: 'Sight words read', icon: '👀', kind: 'sum', tiers: [20, 200, 800] },
    traced: { name: 'Letters traced', icon: '✏️', kind: 'sum', tiers: [10, 52, 300] },
    cases: { name: 'Big + small matches', icon: '🅰️', kind: 'sum', tiers: [20, 150, 600] },
    stories: { name: 'Stories read', icon: '📖', kind: 'sum', tiers: [3, 20, 100] },
    sorted: { name: 'Word types sorted', icon: '🗂️', kind: 'sum', tiers: [20, 150, 600] },
    said: { name: 'Words said out loud', icon: '🎤', kind: 'sum', tiers: [5, 50, 200] },
  },
  'geoscout': {
    games: { name: 'GeoScout games', icon: '🎮', kind: 'sum', hidden: true },
    snaps: { name: 'Blocks snapped (+)', icon: '🧲', kind: 'sum', tiers: [20, 200, 1000] },
    splits: { name: 'Blocks split (−)', icon: '✂️', kind: 'sum', tiers: [10, 100, 500] },
    copies: { name: 'Copies made (×)', icon: '✖️', kind: 'sum', tiers: [5, 50, 250] },
    shares: { name: 'Fair shares (÷)', icon: '➗', kind: 'sum', tiers: [5, 50, 250] },
    balances: { name: 'Scales balanced', icon: '⚖️', kind: 'sum', tiers: [10, 100, 500] },
    compares: { name: 'Right > < = answers', icon: '🟰', kind: 'sum', tiers: [10, 100, 500] },
    avatarWeighs: { name: 'Times you weighed yourself', icon: '🧑', kind: 'sum', tiers: [1, 10, 50] },
    counts: { name: 'Numbers made', icon: '🎯', kind: 'sum', tiers: [10, 100, 500] },
    perfect: { name: 'Perfect rounds', icon: '✅', kind: 'sum', tiers: [10, 100, 500] },
    bestStreak: { name: 'Best perfect streak', icon: '🔥', kind: 'max', tiers: [4, 8, 10] },
    tens: { name: 'Tens towers built', icon: '🔟', kind: 'sum', tiers: [10, 100, 500] },
    wobble: { name: 'Exact towers', icon: '🏗️', kind: 'sum', tiers: [10, 100, 500] },
    fractions: { name: 'Fractions right', icon: '🍕', kind: 'sum', tiers: [10, 100, 500] },
    battleWins: { name: 'Tower battles won', icon: '⚔️', kind: 'sum', tiers: [1, 10, 50] },
    journeys: { name: 'Journey chapters', icon: '📖', kind: 'max', tiers: [1, 3, 6] },
    shapes: { name: 'Shapes built', icon: '🔷', kind: 'sum', tiers: [10, 100, 500] },
    patterns: { name: 'Patterns solved', icon: '🧩', kind: 'sum', tiers: [10, 100, 500] },
    battles: { name: 'Tower battles played', icon: '⚔️', kind: 'sum', hidden: true },
  },
  'wiscount': {   // 🃏🔢 WisCount (vs robot via saveLevelResult, 👥 2 players via saveFeats)
    games: { name: 'WisCount matches', icon: '🎮', kind: 'sum', hidden: true },
    wins: { name: 'WisCount wins', icon: '🔢', kind: 'sum', tiers: [1, 10, 50] },
    sweeps: { name: 'WisCount 3-0 sweeps', icon: '🧹', kind: 'sum', tiers: [1, 5, 20] },
  },
  'wisjack': {   // 🃏🂡 WisJack
    games: { name: 'WisJack matches', icon: '🎮', kind: 'sum', hidden: true },
    wins: { name: 'WisJack wins', icon: '🂡', kind: 'sum', tiers: [1, 10, 50] },
    sweeps: { name: 'WisJack 3-0 sweeps', icon: '🧹', kind: 'sum', tiers: [1, 5, 20] },
    exact: { name: 'Exactly 20 (or 21)', icon: '🎯', kind: 'sum', tiers: [1, 10, 50] },
  },
  'wisdeck': {   // 🃏 WisDeck (plan 11z): quiz feats come with saveLevelResult, deck feats with saveWisDeck
    games: { name: 'WisDeck quizzes', icon: '🎮', kind: 'sum', hidden: true },
    right: { name: 'Right answers', icon: '✅', kind: 'sum', tiers: [50, 500, 3000] },
    bestStreak: { name: 'Best answer streak', icon: '🔥', kind: 'max', tiers: [5, 10, 10] },
    cards: { name: 'Cards won', icon: '🃏', kind: 'sum', tiers: [50, 500, 3000] },
    fullCats: { name: 'Full categories', icon: '🎓', kind: 'max', tiers: [1, 5, 15] },
    cosmic: { name: 'Cosmic cards', icon: '🌌', kind: 'max', tiers: [1, 5, 20] },
    buzzWins: { name: 'WisBuzz wins', icon: '🔔', kind: 'sum', tiers: [1, 10, 50] },
    buzzRight: { name: 'WisBuzz right answers', icon: '✅', kind: 'sum', tiers: [10, 100, 500] },
    daily: { name: 'Daily decks played', icon: '📅', kind: 'sum', tiers: [1, 7, 30] },
  },




  'eyes-brain': {
    games: { name: 'Eyes Brain games', icon: '🎮', kind: 'sum', hidden: true },
    digits: { name: 'Digits remembered', icon: '🔢', kind: 'sum', tiers: [100, 1000, 10000] },
    perfects: { name: 'Perfect rounds', icon: '✅', kind: 'sum', tiers: [10, 100, 500] },
    bestCombo: { name: 'Best combo', icon: '🔥', kind: 'max', tiers: [3, 6, 10] },
    longest: { name: 'Brain level (longest number)', icon: '🏅', kind: 'max', tiers: [6, 10, 14], unit: 'digits' },
    challenge: { name: 'Longest Challenge', icon: '🏔️', kind: 'max', tiers: [6, 10, 15], unit: 'digits' },
    backPerfects: { name: 'Backwards perfects', icon: '🔁', kind: 'sum', tiers: [5, 25, 100] },
    listenPerfects: { name: 'Listen perfects', icon: '👂', kind: 'sum', tiers: [5, 25, 100] },
    chainWins: { name: 'Chain wins', icon: '➕', kind: 'sum', tiers: [1, 10, 50] },
    riots: { name: 'Brain riots', icon: '🧠', kind: 'sum', tiers: [1, 10, 50] },
    daily: { name: 'Daily family numbers', icon: '🎯', kind: 'sum', tiers: [1, 7, 30] },
  },
  'polyplot': {
    games: { name: 'Polyplot games', icon: '🎮', kind: 'sum', hidden: true },
    wins: { name: 'Plot Winner', icon: '🏆', kind: 'sum', tiers: [1, 10, 50] },
    boxes: { name: 'Shape Maker', icon: '⬛', kind: 'sum', tiers: [50, 500, 3000] },
    bestChain: { name: 'Longest chain', icon: '🔗', kind: 'max', tiers: [3, 6, 10] },
    chains3: { name: 'Chains of 3+', icon: '⛓️', kind: 'sum', tiers: [3, 30, 150] },
    catches: { name: 'Creature Catcher', icon: '🪤', kind: 'sum', tiers: [5, 50, 300] },
    hidden: { name: 'Hidden Finder', icon: '🐾', kind: 'sum', tiers: [1, 10, 50] },
    legend: { name: 'Legend Tamer', icon: '🐉', kind: 'sum', tiers: [1, 3, 10] },
    coins: { name: 'Coin Collector', icon: '🪙', kind: 'sum', tiers: [20, 200, 1000] },
    cards: { name: 'Card Player', icon: '🃏', kind: 'sum', tiers: [3, 30, 150] },
    events: { name: 'Storm Survivor', icon: '🌪️', kind: 'sum', tiers: [5, 50, 250] },
    doors: { name: 'Door Maker', icon: '🚪', kind: 'sum', tiers: [1, 10, 50] },
    built: { name: 'Fort Builder', icon: '🏗️', kind: 'sum', tiers: [5, 50, 250] },
    monsters: { name: 'Monster Stopper', icon: '👹', kind: 'sum', tiers: [5, 50, 250] },
    bestWave: { name: 'Waves held', icon: '🛡️', kind: 'max', tiers: [5, 10, 20] },
    fortWins: { name: 'Fort Winner', icon: '🏰', kind: 'sum', tiers: [1, 10, 50] },
    huntGames: { name: 'Hunt games', icon: '🏹', kind: 'sum', hidden: true },
  },
  'soul-bopper': {
    wins: { name: 'Bopper Winner', icon: '🏆', kind: 'sum', tiers: [1, 10, 50] },
    catches: { name: 'Player Catcher', icon: '💥', kind: 'sum', tiers: [5, 50, 300] },
    bots: { name: 'Bot Popper', icon: '🤖', kind: 'sum', tiers: [10, 100, 500] },
    blocks: { name: 'Block Breaker', icon: '🧱', kind: 'sum', tiers: [100, 1000, 5000] },
    chains: { name: 'Chain Reactor', icon: '🔗', kind: 'sum', tiers: [5, 50, 250] },
    kicks: { name: 'Bomb Kicker', icon: '👢', kind: 'sum', tiers: [5, 50, 200] },
    tosses: { name: 'Bomb Tosser', icon: '🤾', kind: 'sum', tiers: [5, 50, 200] },
    comebacks: { name: 'Comeback Kid', icon: '👻', kind: 'sum', tiers: [1, 10, 50] },
    multi: { name: 'Multi Catch', icon: '🎯', kind: 'max', tiers: [2, 3, 4] },
    triple: { name: 'Triple Pop', icon: '💫', kind: 'sum', tiers: [1, 5, 20] },
    pooWins: { name: 'Poo Commander', icon: '💩', kind: 'sum', tiers: [1, 5, 25] },
    holdWins: { name: 'Land Holder', icon: '🏳️', kind: 'sum', tiers: [1, 5, 25] },
    holdSecs: { name: 'Seconds in the zone', icon: '🏳️', kind: 'sum', hidden: true },
    bestWin: { name: 'Best battle level won', icon: '⚔️', kind: 'max', hidden: true },
    games: { name: 'Soul Bopper games', icon: '🎮', kind: 'sum', hidden: true },
    pooGames: { name: 'Classic Avatar games', icon: '💩', kind: 'sum', hidden: true },
    pickups: { name: 'Power-ups grabbed', icon: '✨', kind: 'sum', hidden: true },
    stages: { name: 'Stage Explorer', icon: '🗺️', kind: 'sum', tiers: [5, 30, 100] },
    bosses: { name: 'Boss Breaker', icon: '👑', kind: 'sum', tiers: [1, 3, 7] },
    w_dino: { name: 'Dino world stages', icon: '🦖', kind: 'max', hidden: true }, w_sea: { name: 'Sea world stages', icon: '🐙', kind: 'max', hidden: true }, w_dance: { name: 'Dance world stages', icon: '🪩', kind: 'max', hidden: true }, w_robot: { name: 'Robot world stages', icon: '🤖', kind: 'max', hidden: true },
    w_space: { name: 'Space world stages', icon: '🪐', kind: 'max', hidden: true }, w_sky: { name: 'Sky world stages', icon: '☁️', kind: 'max', hidden: true }, w_zombie: { name: 'Zombie world stages', icon: '🧟', kind: 'max', hidden: true },
    // per world (bomb skin evolution): g_ games, c_ catches, wl_ best level won vs bots (level + 1)
    g_dino: { name: 'Dino games', icon: '🦖', kind: 'sum', hidden: true }, g_sea: { name: 'Sea games', icon: '🐙', kind: 'sum', hidden: true }, g_dance: { name: 'Dance games', icon: '🪩', kind: 'sum', hidden: true }, g_robot: { name: 'Robot games', icon: '🤖', kind: 'sum', hidden: true }, g_space: { name: 'Space games', icon: '🪐', kind: 'sum', hidden: true }, g_sky: { name: 'Sky games', icon: '☁️', kind: 'sum', hidden: true }, g_zombie: { name: 'Zombie games', icon: '🧟', kind: 'sum', hidden: true },
    c_dino: { name: 'Dino catches', icon: '🦖', kind: 'sum', hidden: true }, c_sea: { name: 'Sea catches', icon: '🐙', kind: 'sum', hidden: true }, c_dance: { name: 'Dance catches', icon: '🪩', kind: 'sum', hidden: true }, c_robot: { name: 'Robot catches', icon: '🤖', kind: 'sum', hidden: true }, c_space: { name: 'Space catches', icon: '🪐', kind: 'sum', hidden: true }, c_sky: { name: 'Sky catches', icon: '☁️', kind: 'sum', hidden: true }, c_zombie: { name: 'Zombie catches', icon: '🧟', kind: 'sum', hidden: true },
    wl_dino: { name: 'Dino best win', icon: '🦖', kind: 'max', hidden: true }, wl_sea: { name: 'Sea best win', icon: '🐙', kind: 'max', hidden: true }, wl_dance: { name: 'Dance best win', icon: '🪩', kind: 'max', hidden: true }, wl_robot: { name: 'Robot best win', icon: '🤖', kind: 'max', hidden: true }, wl_space: { name: 'Space best win', icon: '🪐', kind: 'max', hidden: true }, wl_sky: { name: 'Sky best win', icon: '☁️', kind: 'max', hidden: true }, wl_zombie: { name: 'Zombie best win', icon: '🧟', kind: 'max', hidden: true },
  },
  'alignext': {   // 🔴 Drop
    wins: { name: 'Drop Winner', icon: '🔴', kind: 'sum', tiers: [1, 10, 50] },
    lines: { name: 'Line Maker', icon: '〰️', kind: 'sum', tiers: [5, 50, 250] },
    perfect: { name: 'Clean Sweep', icon: '✨', kind: 'sum', tiers: [1, 10, 30] },
    series: { name: 'Best of 3 Champ', icon: '🏆', kind: 'sum', tiers: [1, 5, 20] },
    cards: { name: 'Card Player', icon: '🃏', kind: 'sum', tiers: [5, 25, 100] },
    flips: { name: 'Stand Flipper', icon: '🪜', kind: 'sum', tiers: [1, 5, 20] },
    games: { name: 'Drop games', icon: '🎮', kind: 'sum', hidden: true },
  },
  'omnifile': {   // ❌⭕ Omnifile
    wins: { name: 'Omnifile Winner', icon: '❌', kind: 'sum', tiers: [1, 10, 50] },
    lines: { name: 'Corner Thinker', icon: '〰️', kind: 'sum', tiers: [5, 50, 250] },
    perfect: { name: 'No Chance Given', icon: '✨', kind: 'sum', tiers: [1, 10, 30] },
    series: { name: 'Omni Best of 3', icon: '🏆', kind: 'sum', tiers: [1, 5, 20] },
    cards: { name: 'Omni Card Player', icon: '🃏', kind: 'sum', tiers: [5, 25, 100] },
    covers: { name: 'Stack Coverer', icon: '⬇️', kind: 'sum', tiers: [5, 30, 150] },
    stackWins: { name: 'Stack Winner', icon: '♟️', kind: 'sum', tiers: [1, 10, 50] },
    powers: { name: 'Power Mover', icon: '⚡', kind: 'sum', tiers: [3, 25, 100] },
    games: { name: 'Omnifile games', icon: '🎮', kind: 'sum', hidden: true },
  },
  'snakeast': {   // 🍎 Snakeast
    wins: { name: 'Feast Winner', icon: '🍎', kind: 'sum', tiers: [1, 10, 50] },
    eaten: { name: 'Snake Snacker', icon: '🍏', kind: 'sum', tiers: [50, 500, 3000] },
    longest: { name: 'Long Snake', icon: '🐍', kind: 'max', unit: 'long', tiers: [15, 30, 50] },
    golds: { name: 'Golden Eater', icon: '✨', kind: 'sum', tiers: [5, 50, 250] },
    goldRow: { name: 'Golden Streak', icon: '🥇', kind: 'max', tiers: [2, 3, 5] },
    endless: { name: 'Endless Best', icon: '♾️', kind: 'max', tiers: [500, 3000, 15000] },
    skills: { name: 'Skill Snake', icon: '⚡', kind: 'sum', tiers: [5, 50, 250] },
    duelWins: { name: 'Snake Duel Champ', icon: '👥', kind: 'sum', tiers: [1, 10, 50] },
    games: { name: 'Snakeast games', icon: '🎮', kind: 'sum', hidden: true },
    end0: { name: 'Endless Basic', icon: '♾️', kind: 'max', hidden: true }, end1: { name: 'Endless Junior', icon: '♾️', kind: 'max', hidden: true }, end2: { name: 'Endless Intermediate', icon: '♾️', kind: 'max', hidden: true },
    end3: { name: 'Endless Hard', icon: '♾️', kind: 'max', hidden: true }, end4: { name: 'Endless Extreme', icon: '♾️', kind: 'max', hidden: true }, end5: { name: 'Endless Hardcore', icon: '♾️', kind: 'max', hidden: true },
  },
  'snakigate': {   // 🧭 Snakigate
    wins: { name: 'Slither Winner', icon: '🧭', kind: 'sum', tiers: [1, 10, 50] },
    eaten: { name: 'Dot Gobbler', icon: '🟡', kind: 'sum', tiers: [100, 1000, 6000] },
    longest: { name: 'Mega Snake', icon: '🐉', kind: 'max', unit: 'long', tiers: [40, 100, 200] },
    popped: { name: 'Snake Popper', icon: '💥', kind: 'sum', tiers: [3, 25, 150] },
    skills: { name: 'Arena Skills', icon: '⚡', kind: 'sum', tiers: [5, 50, 250] },
    duelWins: { name: 'Arena Duel Champ', icon: '👥', kind: 'sum', tiers: [1, 10, 50] },
    games: { name: 'Snakigate games', icon: '🎮', kind: 'sum', hidden: true },
  },
  'snakastle': {   // 🏰 Snakastle
    wins: { name: 'Castle Winner', icon: '🏰', kind: 'sum', tiers: [1, 10, 50] },
    land: { name: 'Land Claimer', icon: '🗺️', kind: 'max', unit: '%', tiers: [30, 50, 70] },
    flags: { name: 'Flag Planter', icon: '🚩', kind: 'sum', tiers: [10, 100, 600] },
    cuts: { name: 'Trail Cutter', icon: '✂️', kind: 'sum', tiers: [1, 10, 50] },
    eaten: { name: 'Castle Snacker', icon: '🍎', kind: 'sum', tiers: [20, 200, 1500] },
    longest: { name: 'Castle Snake', icon: '🐍', kind: 'max', unit: 'long', tiers: [10, 25, 50] },
    skills: { name: 'Castle Skills', icon: '⚡', kind: 'sum', tiers: [5, 50, 250] },
    duelWins: { name: 'Land Race Champ', icon: '👥', kind: 'sum', tiers: [1, 10, 50] },
    games: { name: 'Snakastle games', icon: '🎮', kind: 'sum', hidden: true },
  },
  // (per-world feats for 🐍 snake skins are added below FEAT_DEFS: g_<world> games · f_<world> food · l_<world> longest · w_<world> best level won + 1)
  'snaketale': {   // 📜 Snaketale (story — feats only, no board)
    stages: { name: 'Story Stages', icon: '📜', kind: 'max', tiers: [5, 20, 42] },
    chapters: { name: 'Tale Chapters', icon: '📖', kind: 'max', tiers: [1, 3, 6] },
    bosses: { name: 'Boss Beater', icon: '👑', kind: 'max', tiers: [1, 3, 6] },
    stars: { name: 'Story Stars', icon: '⭐', kind: 'max', tiers: [20, 70, 126] },
    eaten: { name: 'Story Snacks', icon: '🍎', kind: 'sum', hidden: true },
  },
  'brawl-buddies': {
    wins: { name: 'Brawl Winner', icon: '🏆', kind: 'sum', tiers: [1, 10, 50] },
    bonks: { name: 'Bonk Machine', icon: '👊', kind: 'sum', tiers: [50, 500, 3000] },
    combo: { name: 'Combo Star', icon: '🔥', kind: 'max', tiers: [3, 6, 10] },
    juggle: { name: 'Sky Juggler', icon: '🌟', kind: 'max', tiers: [2, 4, 5] },
    uppers: { name: 'Uppercut Rocket', icon: '🚀', kind: 'sum', tiers: [5, 50, 250] },
    perfects: { name: 'Untouchable', icon: '✨', kind: 'sum', tiers: [1, 10, 50] },
    powers: { name: 'Power Pusher', icon: '🌀', kind: 'sum', tiers: [5, 50, 200] },
    duoWins: { name: 'Family Brawl Champ', icon: '👥', kind: 'sum', tiers: [1, 10, 50] },
    grabs: { name: 'Grapple Champ', icon: '🤼', kind: 'sum', tiers: [1, 25, 150] },
    breaks: { name: 'Guard Smasher', icon: '🔨', kind: 'sum', tiers: [1, 20, 100] },
    techs: { name: 'Wriggle Wizard', icon: '🪄', kind: 'sum', tiers: [1, 10, 50] },
    tags: { name: 'Tag Team', icon: '🔁', kind: 'sum', tiers: [1, 25, 150] },
    sky: { name: 'Sky Combos', icon: '🌟', kind: 'sum', hidden: true },
    matches: { name: 'Brawls', icon: '🥊', kind: 'sum', hidden: true },
  },
  'brawenture': {   // 🗺️ Brawenture (plan 11i-2)
    tales: { name: 'Family Rescuer', icon: '🗺️', kind: 'sum', tiers: [1, 6, 20] },
    puzzles: { name: 'Puzzle Pro', icon: '🧩', kind: 'sum', tiers: [3, 25, 100] },
    bosses: { name: 'Boss Buster', icon: '😈', kind: 'sum', tiers: [1, 10, 40] },
    found: { name: 'Treasure Finder', icon: '🧸', kind: 'sum', tiers: [3, 18, 50] },
    kos: { name: 'Baddie Bonker', icon: '👊', kind: 'sum', tiers: [25, 250, 1500] },
    coop: { name: 'Team Adventurer', icon: '👥', kind: 'sum', tiers: [1, 10, 30] },
    hardcore: { name: 'Brave Hero', icon: '💀', kind: 'sum', tiers: [1, 3, 6] },
    t1: { name: 'Playground Rumble', icon: '🛝', kind: 'max', hidden: true }, t2: { name: 'Candy Factory Defense', icon: '🍭', kind: 'max', hidden: true },
    t3: { name: 'Castle Climb', icon: '🏰', kind: 'max', hidden: true }, t4: { name: 'Zombie Crawl', icon: '🧟', kind: 'max', hidden: true },
    t5: { name: 'Monster Outbreak', icon: '👾', kind: 'max', hidden: true }, t6: { name: 'Undersea Rescue', icon: '🧜', kind: 'max', hidden: true },
    runs: { name: 'Adventures', icon: '🗺️', kind: 'sum', hidden: true },
  },
  checkers: {
    doubles: { name: 'Double Jumper', icon: '🐸', kind: 'sum', tiers: [1, 10, 25] },
    triples: { name: 'Triple Jumper', icon: '🦘', kind: 'sum', tiers: [1, 5, 15] },
    megas: { name: 'Mega Jumper', icon: '⚡', kind: 'sum', tiers: [1, 3, 10] },
    kings: { name: 'King Maker', icon: '👑', kind: 'sum', tiers: [1, 10, 25] },
    wins: { name: 'Checkers Winner', icon: '🏆', kind: 'sum', tiers: [1, 10, 30] },
    perfect: { name: 'Flawless Win', icon: '💎', kind: 'sum', tiers: [1, 3, 10] },
  },
  chess: {
    castles: { name: 'Castle Builder', icon: '🏰', kind: 'sum', tiers: [1, 10, 25] },
    promos: { name: 'Pawn Promoter', icon: '✨', kind: 'sum', tiers: [1, 5, 15] },
    enpassant: { name: 'En Passant', icon: '🥷', kind: 'sum', tiers: [1, 3, 10] },
    forks: { name: 'Fork Finder', icon: '🍴', kind: 'sum', tiers: [1, 10, 25] },
    checks: { name: 'Check Caller', icon: '♚', kind: 'sum', tiers: [5, 25, 100] },
    dchecks: { name: 'Double Check', icon: '⚡', kind: 'sum', tiers: [1, 3, 10] },
    mates: { name: 'Checkmater', icon: '🏆', kind: 'sum', tiers: [1, 10, 30] },
    fastMate: { name: 'Quick Checkmate', icon: '⏱️', kind: 'min', tiers: [40, 25, 15], unit: 'moves' },
  },
  room: {
    jumps: { name: 'Jumps', icon: '🦘', kind: 'sum', hidden: true },
    crawl: { name: 'Belly crawl', icon: '🐛', kind: 'sum', hidden: true },
    gestures: { name: 'Room moves', icon: '💃', kind: 'sum', hidden: true },
    placed: { name: 'Room things placed', icon: '🪴', kind: 'max', hidden: true },
    visits: { name: 'Rooms visited', icon: '🚪', kind: 'sum', hidden: true },
    gifts: { name: 'Gifts sent', icon: '💝', kind: 'sum', hidden: true },
    received: { name: 'Gifts received', icon: '🎁', kind: 'sum', hidden: true },
    cleans: { name: 'Rooms tidied', icon: '🧹', kind: 'sum', hidden: true },
  },
  app: {
    archive: { name: 'Archive visits', icon: '🏆', kind: 'sum', hidden: true },
    looks: { name: 'Look changes', icon: '🎨', kind: 'sum', hidden: true },
  },
  pinball: {
    topScore: { name: 'High Scorer', icon: '🏆', kind: 'max', tiers: [25000, 75000, 150000] },
    maxCombo: { name: 'Combo Star', icon: '🔥', kind: 'max', tiers: [10, 20, 35] },
    jackpots: { name: 'Jackpot', icon: '🎰', kind: 'sum', tiers: [1, 5, 15] },
    multiballs: { name: 'Multiball', icon: '🎱', kind: 'sum', tiers: [1, 10, 30] },
    scenes: { name: 'Bonus Explorer', icon: '🎪', kind: 'sum', tiers: [1, 5, 15] },
    scene_carnival: { name: 'Big Top', icon: '🎪', kind: 'sum', hidden: true },
    scene_castle: { name: 'Dragon\'s Den', icon: '🐉', kind: 'sum', hidden: true },
    scene_space: { name: 'Wormhole', icon: '🌀', kind: 'sum', hidden: true },
    scene_sea: { name: 'Coral Reef', icon: '🪸', kind: 'sum', hidden: true },
    scene_zombie: { name: 'Graveyard Party', icon: '🪦', kind: 'sum', hidden: true },
    scene_sport: { name: 'Goal Rush', icon: '🥅', kind: 'sum', hidden: true },
    scene_monster: { name: 'Catch Zone', icon: '🫧', kind: 'sum', hidden: true },
    breakouts: { name: 'Break-out', icon: '💥', kind: 'sum', hidden: true },
    skills: { name: 'Skill Shot', icon: '🎯', kind: 'sum', tiers: [1, 10, 25] },
    words: { name: 'Word Wizard', icon: '🔤', kind: 'sum', tiers: [1, 10, 25] },
    boxes: { name: 'Mystery Opener', icon: '🎁', kind: 'sum', tiers: [1, 10, 30] },
    buddy: { name: 'Buddy Bonus', icon: '🐒', kind: 'sum', tiers: [1, 5, 15] },
    chain: { name: 'Lucky Streak', icon: '🍀', kind: 'max', tiers: [3, 5, 10] },
  },
  hopper: {
    bestRows: { name: 'Far Hopper', icon: '🐸', kind: 'max', tiers: [30, 75, 150] },
    coins: { name: 'Coin Hopper', icon: '🪙', kind: 'sum', tiers: [50, 250, 1000] },
    gems: { name: 'Gem Finder', icon: '💎', kind: 'sum', tiers: [1, 10, 40] },
    checkpoints: { name: 'Flag Catcher', icon: '🏁', kind: 'sum', tiers: [1, 10, 40] },
    nearMiss: { name: 'Close Call', icon: '😱', kind: 'sum', tiers: [5, 25, 100] },
    rows: { name: 'Rows hopped', icon: '🐾', kind: 'sum', hidden: true },
  },
  turbo: {
    topSpeed: { name: 'Speedster', icon: '🚀', kind: 'max', unit: 'km/h', tiers: [120, 160, 200] },
    overtakes: { name: 'Overtaker', icon: '🏎️', kind: 'sum', tiers: [25, 150, 500] },
    jumps: { name: 'Jumper', icon: '🦘', kind: 'sum', tiers: [5, 30, 100] },
    drift: { name: 'Drifter', icon: '🌀', kind: 'sum', unit: 's', tiers: [10, 60, 200] },
    coins: { name: 'Coin Racer', icon: '🪙', kind: 'sum', tiers: [50, 250, 1000] },
    wins: { name: 'Race Winner', icon: '🥇', kind: 'sum', tiers: [1, 5, 20] },
    nearMiss: { name: 'Close Shave', icon: '😱', kind: 'sum', hidden: true },
    metres: { name: 'Distance driven', icon: '🐾', kind: 'sum', unit: 'm', hidden: true },
  },
  workshop: {
    made: { name: 'Maker', icon: '🔨', kind: 'sum', tiers: [1, 5, 15] },
    topStars: { name: 'Show Star', icon: '🌟', kind: 'max', tiers: [3, 8, 15] },
    votes: { name: 'Fair Judge', icon: '🗳️', kind: 'sum', tiers: [3, 15, 40] },
    given: { name: 'Kind Crafter', icon: '🎁', kind: 'sum', tiers: [1, 5, 15] },
  },
  'number-grid': {
    solved: { name: 'Grids Solved', icon: '🔢', kind: 'sum', tiers: [5, 25, 100] },
    lines: { name: 'Happy Lines', icon: '🎉', kind: 'sum', tiers: [20, 100, 400] },
    perfect: { name: 'Perfect Grid', icon: '💯', kind: 'sum', tiers: [1, 5, 20] },
    cells: { name: 'Squares Filled', icon: '🔲', kind: 'sum', hidden: true },
    rounds: { name: 'Rounds', icon: '🔢', kind: 'sum', hidden: true },
  },
  'picnic-spots': {   // 🧺 dg-3c Digitinct · Picnic Spots
    solved: { name: 'Picnics Seated', icon: '🧺', kind: 'sum', tiers: [5, 25, 100] },
    perfect: { name: 'Perfect Picnic', icon: '💯', kind: 'sum', tiers: [1, 5, 20] },
    friends: { name: 'Friends Seated', icon: '🌼', kind: 'sum', tiers: [50, 300, 1500] },
    daily: { name: 'Daily Picnics', icon: '🌟', kind: 'sum', tiers: [3, 15, 60] },
    streak: { name: 'Picnic Streak', icon: '📅', kind: 'max', unit: 'days', tiers: [3, 7, 30] },
    grumbles: { name: 'Grumbles', icon: '😣', kind: 'sum', hidden: true },
    rounds: { name: 'Picnics', icon: '🧺', kind: 'sum', hidden: true },
  },
  'pop-blocks': {
    popped: { name: 'Block Popper', icon: '🫧', kind: 'sum', tiers: [200, 1000, 5000] },
    bigGroup: { name: 'Big Group', icon: '💥', kind: 'max', tiers: [8, 12, 20] },
    powers: { name: 'Power Blaster', icon: '🚀', kind: 'sum', tiers: [5, 25, 100] },
    allClear: { name: 'Clean Sweep', icon: '🧹', kind: 'sum', tiers: [1, 5, 20] },
    bestCombo: { name: 'Combo', icon: '🔥', kind: 'max', tiers: [2, 4, 8] },
    rounds: { name: 'Rounds', icon: '🫧', kind: 'sum', hidden: true },
  },
  'block-drop': {
    lines: { name: 'Row Clearer', icon: '🧱', kind: 'sum', tiers: [50, 250, 1000] },
    quads: { name: 'Block Blast', icon: '💥', kind: 'sum', tiers: [1, 10, 50] },
    pieces: { name: 'Blocks Dropped', icon: '🔷', kind: 'sum', hidden: true },
    rounds: { name: 'Rounds', icon: '🧱', kind: 'sum', hidden: true },
  },
  'pose-party': {
    poses: { name: 'Poses Matched', icon: '📷', kind: 'sum', tiers: [20, 150, 600] },
    perfect: { name: 'Perfect Pose', icon: '💯', kind: 'sum', tiers: [1, 10, 50] },
    bestPct: { name: 'Best Match', icon: '🎯', kind: 'max', unit: '%', tiers: [80, 90, 98] },
    speedBest: { name: 'Speed Poser', icon: '⏱️', kind: 'max', tiers: [8, 15, 25] },
    copyBest: { name: 'Copy Cat', icon: '🪞', kind: 'max', tiers: [5, 8, 10] },
    danceBest: { name: 'Dance Star', icon: '💃', kind: 'max', tiers: [1500, 4000, 10000] },   // 📷 best Dance chain score (pose chat S2b-4)
    groupBest: { name: 'Team Poser', icon: '🧑‍🤝‍🧑', kind: 'max', tiers: [4, 8, 10] },   // most group shapes in one game
    booths: { name: 'Photo Booth Artist', icon: '📸', kind: 'sum', tiers: [1, 10, 30] },   // Photo Booth pictures downloaded
    statueBest: { name: 'Statue Star', icon: '🗿', kind: 'max', unit: 's', tiers: [20, 45, 90] },   // most seconds held in one Statue Hold game (S4)
    freezeBest: { name: 'Ice Cube', icon: '🧊', kind: 'max', tiers: [3, 5, 8] },   // perfect freezes in one Freeze Dance
    freezeSecs: { name: 'Frozen seconds', icon: '❄️', kind: 'sum', hidden: true, tiers: [30, 150, 600] },
    mirrorBest: { name: 'Mirror Twins', icon: '🪞', kind: 'max', tiers: [3, 6, 10] },   // mirror rounds matched in one game (S5)
    lettersMade: { name: 'Body Letters', icon: '🔤', kind: 'sum', tiers: [10, 50, 200] },   // letters made with the body (S6)
    posesBuilt: { name: 'Pose Builder', icon: '🛠️', kind: 'max', tiers: [1, 5, 15] },   // own poses in My poses (S7)
  },
  // 🔥 PyraDive feats (pd-1): plan §11 titles per action
  'pyraspike': {
    wins: { name: 'Pyra Winner', icon: '🏆', kind: 'sum', tiers: [1, 10, 50] },
    aces: { name: 'Ace Driver', icon: '🚀', kind: 'sum', tiers: [5, 30, 100] },
    kills: { name: 'Spirit Dunker', icon: '💥', kind: 'sum', tiers: [10, 100, 500] },
    assists: { name: 'Ghost Dinker', icon: '🪶', kind: 'sum', tiers: [10, 100, 500] },
    digs: { name: 'Floor Guardian', icon: '🛡️', kind: 'sum', tiers: [10, 100, 500] },
    dives: { name: 'PyraDiver', icon: '🤸', kind: 'sum', tiers: [5, 50, 200] },
    stuffs: { name: 'Wall Titan', icon: '🧱', kind: 'sum', tiers: [3, 30, 150] },
    sets: { name: 'Sky Setter', icon: '🙌', kind: 'sum', tiers: [20, 200, 1000] },
    bumps: { name: 'Perfect Passer', icon: '🤚', kind: 'sum', tiers: [20, 200, 1000] },
    pyras: { name: 'Flame Starter', icon: '🔥', kind: 'sum', tiers: [5, 50, 250] },
    rally: { name: 'Rally King / Queen', icon: '🔁', kind: 'max', tiers: [10, 20, 40] },
    games: { name: 'PyraDive matches', icon: '🏐', kind: 'sum', hidden: true },
    dinks: { name: 'Dinks', icon: '🪶', kind: 'sum', hidden: true },
    dunks: { name: 'Dunks', icon: '💥', kind: 'sum', hidden: true },
    drives: { name: 'Serves', icon: '🚀', kind: 'sum', hidden: true },
    blocks: { name: 'Blocks', icon: '🧱', kind: 'sum', hidden: true },
    m_beach: { name: 'Beach 2v2 wins', icon: '🏖️', kind: 'sum', hidden: true },
    m_small: { name: 'Small 3v3 wins', icon: '🏫', kind: 'sum', hidden: true },
    m_full: { name: 'Full 6v6 wins', icon: '🏟️', kind: 'sum', hidden: true },
    traps: { name: 'Sticky Feet', icon: '🦵', kind: 'sum', tiers: [20, 200, 1000] },
    pops: { name: 'Pop Star', icon: '⬆️', kind: 'sum', tiers: [20, 200, 1000] },
    edges: { name: 'Edge Lord', icon: '💥', kind: 'sum', tiers: [3, 30, 150] },
    feeds: { name: 'Toss Buddy', icon: '🤲', kind: 'sum', tiers: [10, 100, 500] },
    hoops: { name: 'Hoop Master', icon: '⭕', kind: 'sum', tiers: [5, 50, 250] },
    streak_juggle: { name: 'Juggle Star', icon: '🤹', kind: 'max', tiers: [10, 25, 50] },
    spirits: { name: 'Spirit Diver', icon: '🔥', kind: 'sum', tiers: [1, 20, 100] },
    duos: { name: 'Duo Spirit', icon: '🔥🔥', kind: 'sum', tiers: [1, 10, 50] },
    trios: { name: 'Trio Legend', icon: '🔥🔥🔥', kind: 'sum', tiers: [1, 5, 25] },
    beasts: { name: 'Beast Keeper', icon: '📖', kind: 'max', tiers: [10, 25, 50] },
    cups: { name: 'PyraChamp', icon: '🏆', kind: 'sum', tiers: [1, 5, 20] },
    familyCups: { name: 'Captain Flame', icon: '👑', kind: 'sum', tiers: [1, 3, 10] },
    drill_zone: { name: 'Zone Hits best', icon: '🎯', kind: 'max', hidden: true },
    drill_combo: { name: 'Body Combo best', icon: '🔗', kind: 'max', hidden: true },
    drill_run: { name: 'Rally Run best', icon: '🏃', kind: 'max', hidden: true },
    drill_juggle: { name: 'Juggle best', icon: '🤹', kind: 'max', hidden: true },
    m_strikesolo: { name: 'Strike 1v1 wins', icon: '🦶', kind: 'sum', hidden: true },
    m_strikeduo: { name: 'Strike Duo wins', icon: '🦵', kind: 'sum', hidden: true },
    m_strikeregu: { name: 'Strike Regu wins', icon: '🧶', kind: 'sum', hidden: true },
    m_hoop: { name: 'Hoop Takraw wins', icon: '⭕', kind: 'sum', hidden: true },
    m_sparksolo: { name: 'Spark 1v1 wins', icon: '⚡', kind: 'sum', hidden: true },
    m_sparkduo: { name: 'Spark Duo wins', icon: '🌩️', kind: 'sum', hidden: true },
    m_zonehits: { name: 'Zone Hits played', icon: '🎯', kind: 'sum', hidden: true },
    m_combo: { name: 'Body Combo played', icon: '🔗', kind: 'sum', hidden: true },
    m_rallyrun: { name: 'Rally Run played', icon: '🏃', kind: 'sum', hidden: true },
    m_juggle: { name: 'Juggle played', icon: '🤹', kind: 'sum', hidden: true },
    m_party: { name: 'Spark Party wins', icon: '🌀', kind: 'sum', hidden: true },
    m_cupfour: { name: 'Cup of 4 played', icon: '🏆', kind: 'sum', hidden: true },
    m_cupeight: { name: 'Cup of 8 played', icon: '🏆', kind: 'sum', hidden: true },
    m_familycup: { name: 'Family Cup played', icon: '👑', kind: 'sum', hidden: true },
  },
  'blasoff': {   // ⚽ bo-1
    wins: { name: 'Match Winner', icon: '🏆', kind: 'sum', tiers: [1, 10, 50] },
    goals: { name: 'Golden Boot', icon: '⚽', kind: 'sum', tiers: [10, 100, 500] },
    bestGoals: { name: 'Hat-trick Hero', icon: '🎩', kind: 'max', tiers: [2, 3, 5] },
    assists: { name: 'Playmaker', icon: '🅰️', kind: 'sum', tiers: [5, 50, 200] },
    tricks: { name: 'Trick Master', icon: '🌀', kind: 'sum', tiers: [10, 100, 500] },
    volleys: { name: 'Volley Hero', icon: '🎯', kind: 'sum', tiers: [3, 30, 100] },
    shoutSaves: { name: "Keeper's Voice", icon: '📣', kind: 'sum', tiers: [3, 25, 100] },
    tackles: { name: 'Ball Winner', icon: '🦶', kind: 'sum', tiers: [10, 100, 500] },
    cleanSheets: { name: 'Clean Sheet', icon: '🧤', kind: 'sum', tiers: [1, 10, 50] },
    headers: { name: 'Header Hero', icon: '🤕', kind: 'sum', tiers: [3, 30, 100] },
    matches: { name: 'Matches', icon: '⚽', kind: 'sum', hidden: true },
    win_4v4: { name: '4v4 wins', icon: '⚽', kind: 'sum', hidden: true },
    win_7v7: { name: '7v7 wins', icon: '🏟️', kind: 'sum', hidden: true },
    win_11v11: { name: '11v11 wins', icon: '🌍', kind: 'sum', hidden: true },   // 🌍 bo-2a
    win_5v5: { name: 'Futsal wins', icon: '🥅', kind: 'sum', hidden: true },   // 🏟️ bo-2b
    win_1v1: { name: 'Street wins', icon: '🏙️', kind: 'sum', hidden: true },
    nutmegs: { name: 'Nutmeg King', icon: '🥜', kind: 'sum', tiers: [3, 25, 100] },
    perfects: { name: 'Perfect Timing', icon: '⚡', kind: 'sum', tiers: [5, 50, 200] },   // ⚡ bo-2c
    blasts: { name: 'Star Blaster', icon: '🔥', kind: 'sum', tiers: [1, 10, 50] },
    skills: { name: 'Skill challenges', icon: '🎯', kind: 'sum', hidden: true },   // 🎯 bo-3a
    skillStars: { name: 'Skill Star', icon: '⭐', kind: 'sum', tiers: [10, 50, 150] },
    juggles: { name: 'Keepy-ups', icon: '🦶', kind: 'max', tiers: [10, 25, 50] },
    win_pens: { name: 'Shootout wins', icon: '🥅', kind: 'sum', hidden: true },
    win_battle: { name: 'Tricks Battle wins', icon: '🎤', kind: 'sum', tiers: [1, 10, 50] },   // 🎤 bo-3b
    win_party: { name: 'Party ball wins', icon: '🎉', kind: 'sum', tiers: [1, 10, 50] },   // 🎉 bo-3c
    cups: { name: 'Cup Winner', icon: '🏆', kind: 'sum', tiers: [1, 5, 20] },   // 🏆 r4c (r4a cups)
    leagues: { name: 'League Champion', icon: '📊', kind: 'sum', tiers: [1, 5, 20] },
    familyCups: { name: 'Family Captain', icon: '👑', kind: 'sum', tiers: [1, 5, 20] },
    taleChapters: { name: 'Kick Tale', icon: '📜', kind: 'max', tiers: [1, 3, 6] },   // 📜 r4c (r4b story)
    taleSteps: { name: 'Kick Tale steps', icon: '📜', kind: 'max', hidden: true },
    cupPlays: { name: 'Cup matches', icon: '🏆', kind: 'sum', hidden: true },
    leaguePlays: { name: 'League matches', icon: '📊', kind: 'sum', hidden: true },
    familyPlays: { name: 'Family cup matches', icon: '👑', kind: 'sum', hidden: true },
  },
  // 🔍 Pokadif feats (pk-1)
  'pokadif': {
    found: { name: 'Differences found', icon: '🔎', kind: 'sum', tiers: [20, 200, 1000] },
    cases: { name: 'Cases closed', icon: '📁', kind: 'sum', tiers: [3, 30, 100] },
    perfect: { name: 'Perfect pictures', icon: '🦅', kind: 'sum', tiers: [5, 50, 200] },
    quick: { name: 'Fastest picture', icon: '⚡', kind: 'min', tiers: [40, 20, 10], unit: 's' },
    odd: { name: 'Odd ones found', icon: '🎯', kind: 'sum', tiers: [10, 100, 500] },   // pk-2a
    blinks: { name: 'Blink finds', icon: '👁️', kind: 'sum', tiers: [10, 100, 500] },
    games: { name: 'Pokadif cases', icon: '🔍', kind: 'sum', hidden: true },
    hints: { name: 'Magnifier hints', icon: '🔍', kind: 'sum', hidden: true },
    oops: { name: 'Oops pokes', icon: '❌', kind: 'sum', hidden: true },
  },
  // 🔬 Sciencetory feats (sc-1)
  'sciencetory': {
    tests: { name: 'Lab tests', icon: '🔬', kind: 'sum', tiers: [5, 25, 100] },
    right: { name: 'Good guesses', icon: '🎯', kind: 'sum', tiers: [5, 25, 100] },
    breaks: { name: 'Crash tests', icon: '💥', kind: 'sum', tiers: [1, 10, 50] },
    records: { name: 'Family records', icon: '🏆', kind: 'sum', tiers: [1, 5, 20] },
    testKinds: { name: 'Different tests', icon: '⚙️', kind: 'max', tiers: [3, 6, 12] },
    allKinds: { name: 'Science tests tried', icon: '🧪', kind: 'max', tiers: [6, 12, 17] },   // 🧪 sc-4d (12 strength + 5 science tests on your things)
    samples: { name: 'Sample tests', icon: '🧪', kind: 'sum', hidden: true },
    games: { name: 'Sciencetory runs', icon: '🔬', kind: 'sum', hidden: true },
    elements: { name: 'Element cards', icon: '📇', kind: 'max', tiers: [10, 40, 118] },   // ⚗️ sc-2a (sciChemSave: how many of the 118 you own)
    compounds: { name: 'Molecules built', icon: '⚛️', kind: 'max', tiers: [5, 20, 50] },
    chemRounds: { name: 'Chemistry rounds', icon: '⚗️', kind: 'sum', hidden: true },
    atoms: { name: 'Atoms built', icon: '⚛️', kind: 'max', tiers: [5, 20, 36] },   // ⚛️ sc-2b (sciChemSave kind 'atom': different atoms you built)
    quantumRounds: { name: 'Quantum rounds', icon: '⚛️', kind: 'sum', hidden: true },
    particles: { name: 'Particle cards', icon: '🔬', kind: 'max', tiers: [4, 10, 17] },   // 🔬 sc-2d (sciChemSave kinds quark / collide: Standard-Model cards you own)
    particleRounds: { name: 'Particle rounds', icon: '🔬', kind: 'sum', hidden: true },
    thermoRounds: { name: 'Thermo rounds', icon: '🔥', kind: 'sum', tiers: [5, 20, 60] },   // 🔥 sc-3a (sciChemSave kinds therm / melt / warm / flow)
    electroRounds: { name: 'Electro rounds', icon: '⚡', kind: 'sum', tiers: [5, 20, 60] },   // ⚡ sc-3b (sciChemSave kinds circ / cond / mag / emag)
    opticsRounds: { name: 'Optics rounds', icon: '🌈', kind: 'sum', tiers: [5, 20, 60] },   // 🌈 sc-3c (sciChemSave kinds prism / mixc / mirror / lens)
    acousticsRounds: { name: 'Acoustics rounds', icon: '🔊', kind: 'sum', tiers: [5, 20, 60] },   // 🔊 sc-3d (sciChemSave kinds wave / xylo / echo / thunder)
    geoRounds: { name: 'Geo rounds', icon: '🌍', kind: 'sum', tiers: [5, 20, 60] },   // 🌍 sc-4a (sciChemSave kinds scratch / rocks / compass / quake)
    bioRounds: { name: 'Bio rounds', icon: '🧬', kind: 'sum', tiers: [5, 20, 60] },   // 🧬 sc-4b (sciChemSave kinds skel / sense / heart / tube)
    cosmicRounds: { name: 'Cosmic rounds', icon: '🌌', kind: 'sum', tiers: [5, 20, 60] },   // 🌌 sc-4c (sciChemSave kinds weigh / stars / sundial / planets)
    machineRounds: { name: 'Machine rounds', icon: '🏗️', kind: 'sum', tiers: [5, 20, 60] },   // ⚙️ sc-4d2 (sciChemSave kind lift: levers + pulleys)
  },
  // ⏱️ Pokadif Arcade feats (pk-2b)
  'pokadif-arcade': {
    pictures: { name: 'Most pictures in a run', icon: '📸', kind: 'max', tiers: [5, 10, 15], unit: ' pictures' },
    finishes: { name: 'Speed runs finished', icon: '🏁', kind: 'sum', tiers: [1, 10, 50] },   // ⏱️ pk-3d
    checkpoints: { name: 'Arcade checkpoints', icon: '✅', kind: 'sum', tiers: [3, 20, 100] },
    found: { name: 'Arcade finds', icon: '🔎', kind: 'sum', tiers: [30, 300, 1500] },
    games: { name: 'Arcade runs', icon: '⏱️', kind: 'sum', hidden: true },
    hints: { name: 'Arcade hints', icon: '🔍', kind: 'sum', hidden: true },
    oops: { name: 'Arcade oops', icon: '❌', kind: 'sum', hidden: true },
  },
  'pokadif-case': {
    stories: { name: 'Cases closed', icon: '📁', kind: 'sum', tiers: [1, 10, 30] },   // 📖 pk-3a
    casebook: { name: 'Case books closed', icon: '📚', kind: 'max', tiers: [1, 2, 3] },   // 📖 pk-3b
    lessons: { name: 'Lesson cards', icon: '🎓', kind: 'max', tiers: [3, 6, 9] },
    chapters: { name: 'Chapters', icon: '📖', kind: 'sum', hidden: true },
    games: { name: 'Cases started', icon: '🕵️', kind: 'sum', hidden: true },
    perfect: { name: 'Perfect steps', icon: '🦅', kind: 'sum', hidden: true },
    hints: { name: 'Magnifier hints', icon: '🔍', kind: 'sum', hidden: true },
    oops: { name: 'Oops', icon: '❌', kind: 'sum', hidden: true },
  },
  'sla-brall': {
    wins: { name: 'Match Winner', icon: '🏆', kind: 'sum', tiers: [1, 10, 50] },
    rally: { name: 'Rally Machine', icon: '🔁', kind: 'max', tiers: [10, 25, 50] },
    smash: { name: 'Smash Captain', icon: '💥', kind: 'sum', tiers: [10, 100, 500] },
    aces: { name: 'Ace Server', icon: '🎾', kind: 'sum', tiers: [5, 30, 100] },
    perfect: { name: 'Sweet Spot', icon: '✨', kind: 'sum', tiers: [10, 100, 500] },
    powers: { name: 'Power Player', icon: '⚡', kind: 'sum', tiers: [5, 50, 200] },
    legend: { name: 'Golden Shot', icon: '⭐', kind: 'sum', tiers: [1, 10, 50] },
    goals: { name: 'Goal Getter', icon: '🏒', kind: 'sum', tiers: [10, 100, 500] },
    matches: { name: 'Matches', icon: '🏓', kind: 'sum', hidden: true },
    win_slashot: { name: 'SlaShot wins', icon: '🏒', kind: 'sum', hidden: true },
    win_slapoof: { name: 'SlaPoof wins', icon: '🥒', kind: 'sum', hidden: true },
    win_slaball: { name: 'SlaBall wins', icon: '🎾', kind: 'sum', hidden: true },
    win_slapong: { name: 'SlaPong wins', icon: '🏓', kind: 'sum', hidden: true },
    win_slawall: { name: 'SlaWall wins', icon: '🧱', kind: 'sum', hidden: true },
    win_slabam: { name: 'SlaBam wins', icon: '🏸', kind: 'sum', hidden: true },
    cups: { name: 'Tournament Champion', icon: '🏆', kind: 'sum', tiers: [1, 5, 20] },   // 🏆 round 2: tournaments won
    jumpHits: { name: 'Jump Smasher', icon: '🦘', kind: 'sum', tiers: [5, 50, 200] },   // le-1 🦘 jump smashes that went in
    jumpPerfect: { name: 'Perfect jump smashes', icon: '🦘', kind: 'sum', hidden: true },
    diveSaves: { name: 'Diving Hero', icon: '🤸', kind: 'sum', tiers: [3, 30, 100] },   // le-1 🤸 dive saves
    cupMatches: { name: 'Tournament matches', icon: '🎟️', kind: 'sum', hidden: true },
  },
  'beat-corner': {
    notes: { name: 'Beat Hitter', icon: '🎵', kind: 'sum', tiers: [300, 2000, 10000] },
    perfects: { name: 'Perfect Timing', icon: '💛', kind: 'sum', tiers: [100, 1000, 5000] },
    bestCombo: { name: 'Combo King', icon: '🔥', kind: 'max', tiers: [25, 100, 250] },
    songs: { name: 'Song Star', icon: '🎶', kind: 'sum', tiers: [5, 20, 60] },
    rounds: { name: 'Songs played', icon: '🎵', kind: 'sum', hidden: true },
  },
  'beat-piano': {   // 🎹 plan 11-bc
    songsMade: { name: 'Songs Made', icon: '🎼', kind: 'sum', tiers: [1, 5, 15] },
    songPlays: { name: 'Family Plays', icon: '🎧', kind: 'sum', tiers: [5, 25, 100] },
    famPlays: { name: 'Family songs played', icon: '🎼', kind: 'sum', hidden: true },
    notes: { name: 'Piano Notes', icon: '🎹', kind: 'sum', tiers: [200, 1500, 8000] },
    chords: { name: 'Chord Player', icon: '🎶', kind: 'sum', tiers: [10, 100, 500] },
    bigLines: { name: 'Big-line Notes', icon: '✨', kind: 'sum', tiers: [5, 50, 250] },
    bestCombo: { name: 'Piano Combo', icon: '🔥', kind: 'max', tiers: [20, 60, 150] },
    songs: { name: 'Piano Songs', icon: '🎼', kind: 'sum', tiers: [3, 15, 40] },
    bandSongs: { name: 'Band Songs', icon: '🎸', kind: 'sum', tiers: [1, 10, 30] },
    perfects: { name: 'Piano perfects', icon: '💛', kind: 'sum', hidden: true },
    rounds: { name: 'Piano songs played', icon: '🎹', kind: 'sum', hidden: true },
  },
  'beat-drums': {   // 🥁 plan 11-bc
    famPlays: { name: 'Family songs played (drums)', icon: '🎼', kind: 'sum', hidden: true },
    notes: { name: 'Drum Hits', icon: '🥁', kind: 'sum', tiers: [300, 2000, 10000] },
    fills: { name: 'Drum Fills', icon: '🌀', kind: 'sum', tiers: [5, 50, 250] },
    bestCombo: { name: 'Drum Combo', icon: '🔥', kind: 'max', tiers: [25, 80, 200] },
    songs: { name: 'Drum Songs', icon: '🎼', kind: 'sum', tiers: [3, 15, 40] },
    bandSongs: { name: 'Band Songs', icon: '🎸', kind: 'sum', tiers: [1, 10, 30] },
    perfects: { name: 'Drum perfects', icon: '💛', kind: 'sum', hidden: true },
    rounds: { name: 'Drum songs played', icon: '🥁', kind: 'sum', hidden: true },
  },
  'sweet-swap': {
    matches: { name: 'Sweet Matcher', icon: '🍬', kind: 'sum', tiers: [100, 500, 2000] },
    specials: { name: 'Super Maker', icon: '✨', kind: 'sum', tiers: [5, 25, 100] },
    bestCombo: { name: 'Chain Champ', icon: '🔗', kind: 'max', tiers: [3, 5, 8] },
    rounds: { name: 'Rounds', icon: '🍬', kind: 'sum', hidden: true },
  },
  'word-board': {
    words: { name: 'Word Builder', icon: '🔤', kind: 'sum', tiers: [20, 100, 400] },
    bestMove: { name: 'Big Word', icon: '⚡', kind: 'max', tiers: [25, 50, 90] },
    bingos: { name: 'All 7 Letters', icon: '🌟', kind: 'sum', tiers: [1, 5, 20] },
    togetherGames: { name: 'Family Word Games', icon: '👨‍👩‍👧', kind: 'sum', tiers: [1, 10, 30] },
    quizStars: { name: 'Word Quiz Stars', icon: '🧠', kind: 'sum', tiers: [5, 30, 120] },   // 📖 end-of-game word quiz (11p)
    wins: { name: 'Robot Beaten', icon: '🤖', kind: 'sum', hidden: true },
    rounds: { name: 'Rounds', icon: '🔤', kind: 'sum', hidden: true },
  },
  'number-board': {
    equations: { name: 'Sentence Builder', icon: '➗', kind: 'sum', tiers: [20, 100, 400] },
    bestMove: { name: 'Big Move', icon: '⚡', kind: 'max', tiers: [30, 60, 100] },
    bingos: { name: 'All 8 Tiles', icon: '🌟', kind: 'sum', tiers: [1, 5, 20] },
    togetherGames: { name: 'Family Games', icon: '👨‍👩‍👧', kind: 'sum', tiers: [1, 10, 30] },
    wins: { name: 'Robot Beaten', icon: '🤖', kind: 'sum', hidden: true },
    rounds: { name: 'Rounds', icon: '➗', kind: 'sum', hidden: true },
  },
  'double-up': {
    merges: { name: 'Tile Joiner', icon: '🔀', kind: 'sum', tiers: [100, 500, 2000] },
    bestTile: { name: 'Biggest Tile', icon: '🏆', kind: 'max', tiers: [256, 1024, 4096] },
    rounds: { name: 'Rounds', icon: '🔀', kind: 'sum', hidden: true },
    chTile: { name: 'Challenge Peak', icon: '🏔️', kind: 'max', tiers: [256, 512, 1024] },   // 🏔️ 3 × 3 Challenge (not a level): best tile + best score
    chScore: { name: 'Challenge Score', icon: '🏔️', kind: 'max', hidden: true },
  },
  'math-quest': {
    correct: { name: 'Right Answers', icon: '✅', kind: 'sum', tiers: [50, 250, 1000] },
    bestStreak: { name: 'Number Streak', icon: '🔥', kind: 'max', tiers: [5, 10, 15] },
    perfect: { name: 'Perfect Round', icon: '💯', kind: 'sum', tiers: [1, 5, 20] },
    rounds: { name: 'Rounds', icon: '🧮', kind: 'sum', hidden: true },
    sprintBest: { name: 'Minute Mixer', icon: '⏱️', kind: 'max', tiers: [10, 20, 30] },
    sprintRounds: { name: 'Minute Challenges', icon: '⏱️', kind: 'sum', hidden: true },
    wordRight: { name: 'Word Wizard', icon: '🔤', kind: 'sum', tiers: [25, 100, 400] },   // ➗ mq-w1: right answers in 🔤 Word Sums
    thaiRight: { name: 'Thai Number Reader', icon: '🐘', kind: 'sum', tiers: [25, 100, 400] },   // ➗ mq-w1: right answers in 🐘 เลขคำไทย
    typedRight: { name: 'Pad Pro', icon: '⌨️', kind: 'sum', tiers: [25, 100, 400] },   // ➗ mq-w1: answers typed on the number pad
    storyRight: { name: 'Story Solver', icon: '📖', kind: 'sum', tiers: [10, 50, 200] },   // ➗ mq-w2: right answers in 📖 Story Problems / 📜 โจทย์ปัญหา
    trickRight: { name: 'Trick Spotter', icon: '🕵️', kind: 'sum', tiers: [10, 25, 100] },   // ➗ mq-w3: tricks spotted in 🤔 Trick Questions / 🙃 คำถามหลอก
    testRight: { name: 'Test Ace', icon: '📝', kind: 'sum', tiers: [10, 50, 200] },   // ➗ mq-t1: right answers in 📝 Test Practice / 📝 ข้อสอบ
    signRight: { name: 'Sign Finder', icon: '❓', kind: 'sum', tiers: [10, 50, 200] },   // ➗ mq-w4: ❓ Missing sign
    fixRight: { name: 'Maths Detective', icon: '🔍', kind: 'sum', tiers: [10, 50, 200] },   // ➗ mq-w4: 🔍 Find the mistake (find + fix)
    clockRight: { name: 'Time Teller', icon: '🕐', kind: 'sum', tiers: [10, 50, 200] },   // ➗ mq-w4: 🕐 Clock maths
    listenRight: { name: 'Sharp Ears', icon: '🎧', kind: 'sum', tiers: [10, 50, 200] },   // ➗ mq-w5: 🎧 Listen / 👂 ฟังโจทย์
  },
  memory: {
    pairs: { name: 'Pair Finder', icon: '🃏', kind: 'sum', tiers: [50, 250, 1000] },
    bestStreak: { name: 'Hot Streak', icon: '🔥', kind: 'max', tiers: [4, 8, 16] },
    perfect: { name: 'Perfect Board', icon: '💯', kind: 'sum', tiers: [1, 5, 20] },
    wins: { name: 'Family Champ', icon: '👑', kind: 'sum', tiers: [1, 10, 30] },
  },
};

/* ============ 📏 TITLE_DEFS (from Code.gs) ============ */
// Titles a player can show under their name. f = that player's feats {game: {stat: value}}, x = extra context.
const TITLE_DEFS = [
  { id: 'gearide_star', name: 'Gear Rider', icon: '⚙️', hint: 'Win 10 arena matches in ⚙️ Gearide', rule: f => featVal_(f, 'gearide', 'wins') >= 10 },   // ff-d9
  { id: 'stellore_star', name: 'Stellore Star', icon: '☄️', hint: 'Guide 100 little stars home in ☄️ Stellore', rule: f => featVal_(f, 'stellore', 'home') >= 100 },   // st-r0
  { id: 'pul_mighty', name: 'Tiny but Mighty', icon: '🪝', hint: 'Lift 50 times your own weight in 🪝 Pultrick', rule: f => featVal_(f, 'pultrick', 'timesWeight') >= 50 },   // pul-r0
  { id: 'pul_rigmaster', name: 'Rig Master', icon: '🏗️', hint: 'Build a rig that lifts 100 times your own weight in the 🪝 Pultrick Test Yard', rule: f => featVal_(f, 'pultrick', 'timesWeight') >= 100 },   // pul-r10
  { id: 'pul_scholar', name: 'Rig Scholar', icon: '🎓', hint: 'Finish all 7 Rig School lessons in 🪝 Pultrick', rule: f => featVal_(f, 'pultrick', 'scholar') >= 1 },   // pul-r2
  { id: 'pul_archimedes', name: 'Little Archimedes', icon: '🦉', hint: 'Hit the best rig on 30 jobs in 🪝 Pultrick', rule: f => featVal_(f, 'pultrick', 'parHits') >= 30 },   // pul-r0
  { id: 'numbrew_star', name: 'Numbrew Barista', icon: '🧪', hint: 'Brew 100 perfect orders in 🧪 Numbrew 24', rule: f => featVal_(f, 'numbrew', 'brews') >= 100 },   // nb-r1
  { id: 'globearth_star', name: 'Globearth Star', icon: '🌋', hint: 'Finish 5 quests in 🌋 Globearth', rule: f => featVal_(f, 'globearth', 'quests') >= 5 },   // ge-r1
  { id: 'glowkeep_star', name: 'Glowkeep Star', icon: '🏮', hint: 'Catch 100 in 🏮 Glowkeep TD', rule: f => featVal_(f, 'glowkeep', 'caught') >= 100 },   // gk-r0
  { id: 'creatursue_star', name: 'Creatursue Star', icon: '🔭', hint: 'Take 100 animal photos in 🔭 Creatursue', rule: f => featVal_(f, 'creatursue', 'photos') >= 100 },   // cs-r0
  { id: 'grid_scout', name: 'Sky Scout', icon: '🛸', hint: 'Radio 50 right spots to HQ in 🛸 Gridrone', rule: f => featVal_(f, 'gridrone', 'callsRight') >= 50 },   // gd-r0
  { id: 'grid_rover', name: 'Sea Rover', icon: '🧭', hint: "Open 5 of Mira's chests in 🛸 Gridrone (🗺️ Treasure Trail / 🔗 Chain Hunt)", rule: f => featVal_(f, 'gridrone', 'huntsDone') >= 5 },   // gd-r3a
  { id: 'grid_logbook', name: 'Rover', icon: '📔', hint: "Stamp 20 of Mira's logbook places VISITED in 🛸 Gridrone (🧭 Expedition)", rule: f => featVal_(f, 'gridrone', 'placesVisited') >= 20 },   // gd-r3b1
  { id: 'grid_lifeboat', name: 'Lifeboat Captain', icon: '🛟', hint: "Radio 12 rescues to Mira's lighthouse in 🛸 Gridrone", rule: f => featVal_(f, 'gridrone', 'rescues') >= 12 },   // gd-r5a
  { id: 'typo_homerow', name: 'Home Row Hero', icon: '⌨️', hint: 'Feed Qwerty 500 keys in 👾 Typonster', rule: f => featVal_(f, 'typonster', 'keysTyped') >= 500 },   // ty-r0
  { id: 'typo_steady', name: 'Steady Fingers', icon: '🎯', hint: 'Deliver a letter with 98 % right keys at ⚡ Hard or higher in 👾 Typonster', rule: f => featVal_(f, 'typonster', 'accHard') >= 98 },   // ty-r4g
  { id: 'typo_express', name: 'Express Driver', icon: '🚂', hint: 'Beat 🚁 Zip the mail drone 10 times in 👾 Typonster ⚡ Express', rule: f => featVal_(f, 'typonster', 'zipBeaten') >= 10 },   // ty-r4g
  { id: 'typo_twoscript', name: 'Two-Script Traveller', icon: '🧳', hint: 'Deliver to the last station of the 🇬🇧 AND the 🇹🇭 line in 👾 Typonster', rule: f => featVal_(f, 'typonster', 'enDone') >= 1 && featVal_(f, 'typonster', 'thDone') >= 1 },   // ty-r4g
  { id: 'typo_author', name: 'Night Port Author', icon: '🖋️', hint: 'Write 2 000 story words at the ✍️ Story Desk and get 1 reply letter from Postmaster Pip in 👾 Typonster', rule: f => featVal_(f, 'typonster', 'storyWords') >= 2000 && featVal_(f, 'typonster', 'repliesGot') >= 1 },   // ty-r5c
  { id: 'sortopus_star', name: 'Tidy Tentacle', icon: '🐙', hint: 'Put 100 things home in 🐙 Sortopus', rule: f => featVal_(f, 'sortopus', 'sorted') >= 100 },   // sort-b1
  { id: 'sortopus_sea', name: 'Sea Keeper', icon: '♻️', hint: 'Keep 50 bits of trash out of the sea in 🐙 Sortopus', rule: f => featVal_(f, 'sortopus', 'trashSaved') >= 50 },   // sort-b1
  { id: 'sortopus_rules', name: 'Rule Finder', icon: '💀', hint: 'Find 10 hidden rules in 🐙 Sortopus', rule: f => featVal_(f, 'sortopus', 'rulesFound') >= 10 },   // sort-b4c
  { id: 'sortopus_shelf', name: 'Shelf Star', icon: '🗄️', hint: 'Clear 25 shelves in 🐙 Sortopus', rule: f => featVal_(f, 'sortopus', 'shelvesDone') >= 25 },   // sort-b4c
  { id: 'sortopus_table', name: 'Table Planner', icon: '🪵', hint: 'Use the 🪵 Table 100 times in 🐙 Sortopus', rule: f => featVal_(f, 'sortopus', 'tableUses') >= 100 },   // sort-b4c
  { id: 'sortopus_hermy', name: 'Hermy\'s Rival', icon: '🐚', hint: 'Beat Hermy 10 times on 🔦 or harder in 🐙 Sortopus', rule: f => featVal_(f, 'sortopus', 'hermyWins') >= 10 },   // sort-b4c
  { id: 'sortopus_tide', name: 'Tide Keeper', icon: '🍾', hint: 'Clear 7 daily bottles on the first try in 🐙 Sortopus', rule: f => featVal_(f, 'sortopus', 'dailies') >= 7 },   // sort-b4c
  { id: 'taglight_star', name: 'Glow Champ', icon: '💡', hint: 'Win 10 matches in 💡 Taglight', rule: f => featVal_(f, 'taglight', 'wins') >= 10 },   // tg-r0
  { id: 'nogshot_shooer', name: 'Raccoon Shooer', icon: '🐾', hint: 'Shoo 🦝 Swipe off your ball 25 times in ⛳ Nogshot (⚡ Hard)', rule: f => featVal_(f, 'nogshot', 'swipeShoos') >= 25 },   // nog-r5a
  { id: 'nogshot_pieace', name: 'Pie Tin Ace', icon: '🥧', hint: 'Ring Nog’s chains from the tee with a pie tin in ⛳ Nogshot 🥏 Disc golf', rule: f => featVal_(f, 'nogshot', 'discAces') >= 1 },   // nog-r6a
  { id: 'nogshot_curlkid', name: 'Curl Kid', icon: '🎀', hint: 'Bend the ball into Nog’s barrel 10 times in ⛳ Nogshot ⚽ Soccer golf', rule: f => featVal_(f, 'nogshot', 'curlGoals') >= 10 },   // nog-r6b
  { id: 'nogshot_pond', name: 'Pond Hopper', icon: '🦆', hint: 'Fly your ball over the water 10 times in ⛳ Nogshot', rule: f => featVal_(f, 'nogshot', 'pondHops') >= 10 },   // nog-h3
  { id: 'nogshot_brave', name: 'Brave Golfer', icon: '🔥', hint: 'Play the red brave way on Nog’s map 5 times in ⛳ Nogshot', rule: f => featVal_(f, 'nogshot', 'braveWays') >= 5 },   // nog-h3
  { id: 'nogshot_goldentee', name: 'Golden Tee', icon: '🏆', hint: 'Win Nog’s Tournament in ⛳ Nogshot', rule: f => featVal_(f, 'nogshot', 'cupWins') >= 1 },   // nog-cup1
  { id: 'nogshot_star', name: 'Nogshot Star', icon: '⛳', hint: 'Make par or better 10 times in ⛳ Nogshot', rule: f => featVal_(f, 'nogshot', 'pars') >= 10 },   // nog-r1
  { id: 'flingdom_star', name: 'Far Flinger', icon: '🗡️', hint: 'Throw the javelin 32 m in 🎯 Flingdom', rule: f => featVal_(f, 'flingdom', 'javBest') >= 32 },   // fl-c2
  { id: 'dashboree_star', name: 'Party Star', icon: '🎉', hint: 'Win 3 party runs in 🎉 Dashboree', rule: f => featVal_(f, 'dashboree', 'runsWon') >= 3 },   // db-r0a
  { id: 'boxstery_star', name: 'Grand Unboxer', icon: '🗝️', hint: 'Open 100 locks in 🗝️ Boxstery', rule: f => featVal_(f, 'boxstery', 'locksOpened') >= 100 },   // pb-r0
  { id: 'paintpult_splat', name: 'Sharp Splatter', icon: '🎨', hint: 'Splat 100 hidden squares in 🏝️ Paintpult', rule: f => featVal_(f, 'paintpult', 'hits') >= 100 },   // paintpult-r0
  { id: 'paintpult_fog', name: 'Fog Finder', icon: '🔦', hint: 'Solve 10 🧩 Paint Puzzles in 🏝️ Paintpult', rule: f => featVal_(f, 'paintpult', 'puzzles') >= 10 },   // pp-r1
  { id: 'paintpult_book', name: 'Puzzle Painter', icon: '📖', hint: 'Finish all 6 📖 Puzzle Books in 🏝️ Paintpult', rule: f => featVal_(f, 'paintpult', 'books') >= 6 },   // pp-r3b
  { id: 'paintpult_defender', name: 'Island Defender', icon: '🛡️', hint: 'Win 5 🏝️ Paintpult battles with none of your pieces painted', rule: f => featVal_(f, 'paintpult', 'flawless') >= 5 },   // pp-r1
  { id: 'cw_safecracker', name: 'Safe Cracker', icon: '🔐', hint: 'Crack 25 vaults in 🔐 Crackaword', rule: f => featVal_(f, 'crackaword', 'cracked') >= 25 },   // cw-r0
  { id: 'cw_whisperer', name: 'Lock Whisperer', icon: '🩺', hint: 'Crack 10 🔐 Crackaword vaults in a row', rule: f => featVal_(f, 'crackaword', 'bestStreak') >= 10 },   // cw-r0
  { id: 'cw_oneshot', name: 'One-Shot Wonder', icon: '🎯', hint: 'Crack a 🔐 Crackaword vault in 1 or 2 tries', rule: f => { const v = featVal_(f, 'crackaword', 'fewest'); return v > 0 && v <= 2; } },   // cw-r0
  { id: 'cw_thief', name: 'Thief Catcher', icon: '🦹', hint: 'Open 15 doors in one ♾️ Endless Chase in 🔐 Crackaword', rule: f => featVal_(f, 'crackaword', 'chaseDoors') >= 15 },   // 🔐 cw-r3c
  { id: 'imaword_star', name: 'Picture Puzzler', icon: '🖼️', hint: 'Make 100 words in 🖼️ ImaWord', rule: f => featVal_(f, 'imaword', 'words') >= 100 },   // iw-r1
  { id: 'imaword_chain', name: 'Chain Champ', icon: '🔗', hint: 'Make a 5-word 🔗 Word Chain in 🖼️ ImaWord', rule: f => featVal_(f, 'imaword', 'chain') >= 5 },   // iw-r3
  { id: 'imaword_inventor', name: 'Word Inventor', icon: '✏️', hint: 'Invent 10 things in ✏️ ImaWord Inventor Lab', rule: f => featVal_(f, 'imaword', 'inventions') >= 10 },   // iw-r3
  { id: 'spellspin_wizard', name: 'Word Wizard', icon: '🧙', hint: 'Spell 300 words in 🌀 SpellSpin', rule: f => featVal_(f, 'spellspin', 'words') >= 300 },   // ss-r0
  { id: 'spellspin_bonus', name: 'Bonus Hunter', icon: '✨', hint: 'Find 100 bonus words in 🌀 SpellSpin', rule: f => featVal_(f, 'spellspin', 'bonus') >= 100 },   // ss-r0
  { id: 'spellspin_ace', name: 'Anagram Ace', icon: '🔤', hint: 'Spell a 7-letter word in 🌀 SpellSpin', rule: f => featVal_(f, 'spellspin', 'longest') >= 7 },   // ss-r0
  { id: 'spellspin_storm', name: 'Storm Chaser', icon: '⚡', hint: 'Score 60 in one ⚡ Spell Storm in 🌀 SpellSpin', rule: f => featVal_(f, 'spellspin', 'storm') >= 60 },   // 🌀 ss-r4
  { id: 'spellspin_bloomer', name: 'Land Bloomer', icon: '🌸', hint: 'Clear 🗺️ Journey stop 25 in 🌀 SpellSpin', rule: f => featVal_(f, 'spellspin', 'stops') >= 25 },   // 🌀 ss-r4
  { id: 'spellspin_voyager', name: 'Spell Voyager', icon: '🪐', hint: 'Clear 🗺️ Journey stop 150 — all 6 lands — in 🌀 SpellSpin', rule: f => featVal_(f, 'spellspin', 'stops') >= 150 },   // 🌀 ss-r4
  { id: 'spellspin_champ', name: 'Family Champ', icon: '🥇', hint: 'Win 5 👥 Take Turns or 🏁 Word Race games in 🌀 SpellSpin', rule: f => featVal_(f, 'spellspin', 'wins') >= 5 },   // 🌀 ss-r4
  { id: 'spellspin_daily', name: 'Daily Speller', icon: '🌟', hint: 'Solve 10 🌟 Daily Spells in 🌀 SpellSpin', rule: f => featVal_(f, 'spellspin', 'daily') >= 10 },   // 🌀 ss-r4
  { id: 'cc_hotshot', name: 'Hot Shot', icon: '🔥', hint: 'Find 25 secrets in 🌡️ Closecret', rule: f => featVal_(f, 'closecret', 'found') >= 25 },   // cc-r0
  { id: 'cc_mindreader', name: 'Mind Reader', icon: '🧠', hint: 'Find a 🌡️ Closecret secret in 5 guesses or fewer', rule: f => { const v = featVal_(f, 'closecret', 'fewest'); return v > 0 && v <= 5; } },   // cc-r0
  { id: 'cc_sniff', name: 'Sniff Master', icon: '🐶', hint: 'Find 100 secrets in 🌡️ Closecret', rule: f => featVal_(f, 'closecret', 'found') >= 100 },   // cc-r0
  { id: 'cc_daily', name: 'Daily Sniffer', icon: '🌟', hint: 'Find the 🌟 Daily Secret in 🌡️ Closecret 5 days in a row', rule: f => featVal_(f, 'closecret', 'dailyStreak') >= 5 },   // cc-r5
  { id: 'gopalm_palmer', name: 'Stone Palmer', icon: '🎩', hint: 'Palm 100 stones in ⚫⚪ GOpalm', rule: f => featVal_(f, 'gopalm', 'captured') >= 100 },   // gp-r0
  { id: 'gopalm_showman', name: 'Showman', icon: '🎩', hint: 'Win 5 🎩 Magic Show games in ⚫⚪ GOpalm', rule: f => featVal_(f, 'gopalm', 'magicWins') >= 5 },   // gp-r3
  { id: 'gopalm_team', name: 'Team Captain', icon: '🤝', hint: 'Win 5 👨‍👩‍👧 Pair Go games in ⚫⚪ GOpalm', rule: f => featVal_(f, 'gopalm', 'pairWins') >= 5 },   // gp-r4
  { id: 'gopalm_blitz', name: 'Lightning Palm', icon: '⚡', hint: 'Win 5 ⏱️ Blitz games in ⚫⚪ GOpalm', rule: f => featVal_(f, 'gopalm', 'blitzWins') >= 5 },   // gp-r6
  { id: 'gopalm_book', name: 'Trick Book Master', icon: '📖', hint: 'Solve 18 🧩 Magic Tricks in ⚫⚪ GOpalm', rule: f => featVal_(f, 'gopalm', 'puzzles') >= 18 },   // gp-r5
  { id: 'gopalm_book2', name: 'Trick Book Master II', icon: '📚', hint: 'Solve 54 🧩 Magic Tricks in ⚫⚪ GOpalm (half of the 3 trick books)', rule: f => featVal_(f, 'gopalm', 'puzzles') >= 54 },   // 📖 gp-r10
  { id: 'ar_builder', name: 'Town Builder', icon: '🏰', hint: 'Build 100 town buildings in ⚔️ AvataRealm', rule: f => featVal_(f, 'avatarealm', 'buildings') >= 100 },   // 🏰⚔️ ar-r1c
  { id: 'ar_warden', name: 'Realm Warden', icon: '⚔️', hint: 'Land 300 counter-wheel hits in ⚔️ AvataRealm', rule: f => featVal_(f, 'avatarealm', 'counterHits') >= 300 },
  { id: 'ar_ruler', name: 'Realm Ruler', icon: '👑', hint: 'Win 25 ⚔️ AvataRealm battles', rule: f => featVal_(f, 'avatarealm', 'wins') >= 25 },
  { id: 'ar_dino', name: 'Dino Chief', icon: '🦖', hint: 'Win 10 ⚔️ AvataRealm battles as 🦖 Raptor Ridge', rule: f => featVal_(f, 'avatarealm', 'winsRaptor') >= 10 },   // 👑 ar-r2-6b
  { id: 'ar_gear', name: 'Gear Boss', icon: '🤖', hint: 'Win 10 ⚔️ AvataRealm battles as 🤖 Bolt Works', rule: f => featVal_(f, 'avatarealm', 'winsBolt') >= 10 },
  { id: 'ar_chef', name: 'Top Chef', icon: '🍳', hint: 'Win 10 ⚔️ AvataRealm battles as 🍳 Kitchen Crew', rule: f => featVal_(f, 'avatarealm', 'winsKitchen') >= 10 },
  { id: 'ar_eater', name: 'Big Eater', icon: '🍽️', hint: 'Win 10 ⚔️ AvataRealm battles as 🍽️ Hungry Horde', rule: f => featVal_(f, 'avatarealm', 'winsHorde') >= 10 },
  { id: 'ar_shrine', name: 'Shrine Keeper', icon: '⭐', hint: 'Take 50 ⭐ star shrines in ⚔️ AvataRealm', rule: f => featVal_(f, 'avatarealm', 'shrines') >= 50 },
  { id: 'ar_wonder', name: 'Wonder Seeker', icon: '🌌', hint: 'Light 20 🌌 wonders in ⚔️ AvataRealm', rule: f => featVal_(f, 'avatarealm', 'wonders') >= 20 },
  { id: 'td_swatter', name: 'Suitor Swatter', icon: '💫', hint: 'Bonk 500 suitors away in 🐉👑 Dra-Princess Diary', rule: f => featVal_(f, 'td-draprincess', 'bonks') >= 500 },
  { id: 'td_tamer', name: 'Dragon Tamer', icon: '🐉', hint: 'Evolve your TD-Stories heroes 10 times', rule: f => featVal_(f, 'td-draprincess', 'evolves') >= 10 },
  { id: 'td_heart', name: 'Dragon Heart', icon: '❤️‍🔥', hint: 'Unlock an ULTIMATE in TD-Stories', rule: f => featVal_(f, 'td-draprincess', 'ultimates') >= 1 },
  { id: 'af_smith', name: 'Forge Master', icon: '⚒️', hint: 'Forge 20 things at the ⚒️ forge', rule: f => featVal_(f, 'artifactory', 'forge') >= 20 },
  { id: 'af_potter', name: 'Potter', icon: '🏺', hint: 'Fire 20 pots in the kiln', rule: f => featVal_(f, 'artifactory', 'pottery') >= 20 },
  { id: 'af_printer', name: '3D Printer Pro', icon: '🖨️', hint: 'Print 20 things on the 🖨️ 3D printer', rule: f => featVal_(f, 'artifactory', 'print') >= 20 },
  { id: 'af_show', name: 'Show Star', icon: '🎭', hint: 'Get 10 ⭐ for one crafted thing in the 🎭 Design Show', rule: f => featVal_(f, 'artifactory', 'showStars') >= 10 },
  { id: 'af_master', name: 'Master Maker', icon: '🏭', hint: 'Make 25 things in Artifactory', rule: f => featVal_(f, 'artifactory', 'made') >= 25 },
  { id: 'af_gem', name: 'Gem Cutter', icon: '💎', hint: 'Cut 10 gems at the 💎 stone station', rule: f => featVal_(f, 'artifactory', 'gems') >= 10 },
  { id: 'af_lathe', name: 'Lathe Legend', icon: '🌀', hint: 'Get 3 ⭐ on 10 lathe blueprints', rule: f => featVal_(f, 'artifactory', 'latheStars') >= 10 },
  { id: 'af_fixit', name: 'Fix-it Hero', icon: '🔧', hint: 'Repair 10 broken things in Artifactory', rule: f => featVal_(f, 'artifactory', 'repairs') >= 10 },
  { id: 'bp_reader', name: 'Blueprint Reader', icon: '📘', hint: 'Stamp 5 pages of the 📘 Blueprint Book (all 12 with ⭐)', rule: f => featVal_(f, 'artifactory', 'bpPages') >= 5 },
  { id: 'bp_scholar', name: 'Blueprint Scholar', icon: '🎓', hint: 'Stamp 15 pages of the 📘 Blueprint Book', rule: f => featVal_(f, 'artifactory', 'bpPages') >= 15 },
  { id: 'bp_grand', name: 'Grand Master Maker', icon: '👑', hint: 'Stamp 40 pages of the 📘 Blueprint Book', rule: f => featVal_(f, 'artifactory', 'bpPages') >= 40 },
  { id: 'bp_daily', name: 'Daily Maker', icon: '📅', hint: 'Get ⭐ on 30 Blueprints of the Day', rule: f => featVal_(f, 'artifactory', 'bpDaily') >= 30 },
  { id: 'af_remix', name: 'Remix Royalty', icon: '✨', hint: 'Remix 10 things in Artifactory', rule: f => featVal_(f, 'artifactory', 'remixes') >= 10 },
  { id: 'gr_sound', name: 'Sound Explorer', icon: '🔊', hint: 'Find 30 letter sounds in GeoRead', rule: f => featVal_(f, 'georead', 'sounds') >= 30 },
  { id: 'gr_wizard', name: 'Word Wizard', icon: '🧙', hint: 'Blend or build 100 words in GeoRead', rule: f => featVal_(f, 'georead', 'blends') + featVal_(f, 'georead', 'built') >= 100 },
  { id: 'gr_story', name: 'Story Star', icon: '📖', hint: 'Read 10 stories in GeoRead', rule: f => featVal_(f, 'georead', 'stories') >= 10 },
  { id: 'gr_journey', name: 'Word Kingdom Hero', icon: '👑', hint: 'Finish all 6 chapters of the Alphabet Road in GeoRead', rule: f => featVal_(f, 'georead', 'chapters') >= 6 },
  { id: 'gs_scout', name: 'Number Scout', icon: '🔢', hint: 'Make 100 numbers in GeoScout 🧱 Count', rule: f => featVal_(f, 'geoscout', 'counts') >= 100 },
  { id: 'gs_balance', name: 'Balance Master', icon: '⚖️', hint: 'Balance the scale 100 times in GeoScout', rule: f => featVal_(f, 'geoscout', 'balances') >= 100 },
  { id: 'gs_tower', name: 'Tower Ace', icon: '🏗️', hint: 'Build 50 exact towers in GeoScout 🏗️ Wobble tower', rule: f => featVal_(f, 'geoscout', 'wobble') >= 50 },
  { id: 'gs_story', name: 'Number Storyteller', icon: '📖', hint: 'Finish all 6 GeoScout 📖 Journey chapters', rule: f => featVal_(f, 'geoscout', 'journeys') >= 6 },
  { id: 'bc_composer', name: 'Composer', icon: '🎼', hint: 'Make 3 songs in the BeatCorner 🎼 Song Maker', rule: f => featVal_(f, 'beat-piano', 'songsMade') >= 3 },
  { id: 'bc_keys', name: 'Keyboard Kid', icon: '🎹', hint: 'Pass 5 🎹 Piano songs in BeatCorner', rule: f => featVal_(f, 'beat-piano', 'songs') >= 5 },
  { id: 'bc_drums', name: 'Drum Hero', icon: '🥁', hint: 'Pass 5 🥁 Drums songs in BeatCorner', rule: f => featVal_(f, 'beat-drums', 'songs') >= 5 },
  { id: 'bc_band', name: 'Band Leader', icon: '🎸', hint: 'Play 3 🎸 Band songs together in BeatCorner', rule: f => featVal_(f, 'beat-piano', 'bandSongs') + featVal_(f, 'beat-drums', 'bandSongs') >= 3 },
  { id: 'wd_sage', name: 'Card Sage', icon: '🦉', hint: 'Win 200 cards in 🃏 WisDeck quizzes', rule: f => featVal_(f, 'wisdeck', 'cards') >= 200 },
  { id: 'wd_count', name: 'Count Master', icon: '🔢', hint: 'Win 10 🔢 WisCount matches', rule: f => featVal_(f, 'wiscount', 'wins') >= 10 },
  { id: 'wd_twenty', name: 'Twenty Hero', icon: '🎯', hint: 'Hit exactly 20 (or 21) 10 times in 🂡 WisJack', rule: f => featVal_(f, 'wisjack', 'exact') >= 10 },
  { id: 'wd_cosmic', name: 'Cosmic Collector', icon: '🌌', hint: 'Grow a WisDeck card to 🌌 Cosmic (15 duplicates)', rule: f => featVal_(f, 'wisdeck', 'cosmic') >= 1 },
  { id: 'ebr_master', name: 'Memory Master', icon: '🧠', hint: 'Remember a 12-digit number perfectly in Eyes Brain Riot', rule: f => featVal_(f, 'eyes-brain', 'longest') >= 12 },
  { id: 'ebr_combo', name: 'Combo Riot', icon: '🔥', hint: 'Get a combo of 8 perfect rounds in Eyes Brain Riot', rule: f => featVal_(f, 'eyes-brain', 'bestCombo') >= 8 },
  { id: 'ebr_echo', name: 'Echo Ears', icon: '👂', hint: '25 perfect 👂 Listen rounds in Eyes Brain Riot', rule: f => featVal_(f, 'eyes-brain', 'listenPerfects') >= 25 },
  { id: 'ebr_back', name: 'Backwards Brain', icon: '🔁', hint: '25 perfect 🔁 Backwards rounds in Eyes Brain Riot', rule: f => featVal_(f, 'eyes-brain', 'backPerfects') >= 25 },
  { id: 'pp_box', name: 'Box Boss', icon: '⬛', hint: 'Close 300 shapes in Polyplot', rule: f => featVal_(f, 'polyplot', 'boxes') >= 300 },
  { id: 'pp_chain', name: 'Chain Champion', icon: '🔗', hint: 'Close 8 shapes in one turn in Polyplot', rule: f => featVal_(f, 'polyplot', 'bestChain') >= 8 },
  { id: 'pp_catch', name: 'Creature Catcher', icon: '🪤', hint: 'Catch 100 creatures in Polyplot 🏹 Hunt', rule: f => featVal_(f, 'polyplot', 'catches') >= 100 },
  { id: 'pp_master', name: 'Archinota Master', icon: '🌀', hint: 'Beat 💀 Hardcore in Polyplot', rule: (f, x) => (x.cleared['polyplot'] || 0) >= 6 },
  { id: 'sb_boss', name: 'Bopper Boss', icon: '💣', hint: 'Win 20 Soul Bopper games', rule: f => featVal_(f, 'soul-bopper', 'wins') >= 20 },
  { id: 'sb_chain', name: 'Chain Reactor', icon: '🔗', hint: 'Set off 50 chain pops in Soul Bopper', rule: f => featVal_(f, 'soul-bopper', 'chains') >= 50 },
  { id: 'sb_comeback', name: 'Comeback Kid', icon: '👻', hint: 'Come back 10 times in Soul Bopper (👻 soul swap or 💩 edge throw)', rule: f => featVal_(f, 'soul-bopper', 'comebacks') >= 10 },
  { id: 'sb_poo', name: 'Poo Commander', icon: '💩', hint: 'Win 5 💩 Classic Avatar games in Soul Bopper', rule: f => featVal_(f, 'soul-bopper', 'pooWins') >= 5 },
  { id: 'ax_line', name: 'Line Master', icon: '〰️', hint: 'Make 50 lines of 3 in Alignext (Drop + Omnifile)', rule: f => featVal_(f, 'alignext', 'lines') + featVal_(f, 'omnifile', 'lines') >= 50 },
  { id: 'ax_stack', name: 'Stack King', icon: '👑', hint: 'Cover 30 pieces in Alignext Omnifile Stack', rule: f => featVal_(f, 'omnifile', 'covers') >= 30 },
  { id: 'ax_cards', name: 'Card Shark', icon: '🃏', hint: 'Play 25 skill cards in Alignext', rule: f => featVal_(f, 'alignext', 'cards') + featVal_(f, 'omnifile', 'cards') >= 25 },
  { id: 'ax_gravity', name: 'Gravity Guru', icon: '🪜', hint: 'Flip the Drop stand upside down 5 times', rule: f => featVal_(f, 'alignext', 'flips') >= 5 },
  { id: 'ax_legend', name: 'Alignext Legend', icon: '💀', hint: 'Beat 💀 Hardcore in Alignext Drop or Omnifile', rule: (f, x) => (x.cleared['alignext'] || 0) >= 6 || (x.cleared['omnifile'] || 0) >= 6 },
  { id: 'sn_charmer', name: 'Snake Charmer', icon: '🐍', hint: 'Play 10 Snakize games (any mode)', rule: f => featVal_(f, 'snakeast', 'games') + featVal_(f, 'snakigate', 'games') + featVal_(f, 'snakastle', 'games') >= 10 },
  { id: 'sn_feast', name: 'Feast Master', icon: '🍎', hint: 'Eat 500 food in Snakeast', rule: f => featVal_(f, 'snakeast', 'eaten') >= 500 },
  { id: 'sn_slither', name: 'Slither King', icon: '👑', hint: 'Pop 25 snakes in Snakigate', rule: f => featVal_(f, 'snakigate', 'popped') >= 25 },
  { id: 'sn_land', name: 'Land Lord', icon: '🏰', hint: 'Own 60 % of the map in Snakastle', rule: f => featVal_(f, 'snakastle', 'land') >= 60 },
  { id: 'sn_tale', name: 'Tale Hero', icon: '📜', hint: 'Finish all 6 Snaketale chapters', rule: f => featVal_(f, 'snaketale', 'chapters') >= 6 },
  { id: 'sn_legend', name: 'Snakize Legend', icon: '💀', hint: 'Beat 💀 Hardcore in any Snakize mode', rule: (f, x) => (x.cleared['snakeast'] || 0) >= 6 || (x.cleared['snakigate'] || 0) >= 6 || (x.cleared['snakastle'] || 0) >= 6 },
  { id: 'bb_buddy', name: 'Bonk Buddy', icon: '🥊', hint: 'Win 10 Brawl Buddies fights', rule: f => featVal_(f, 'brawl-buddies', 'wins') >= 10 },
  { id: 'bb_combo', name: 'Combo Captain', icon: '🔥', hint: 'Land a 10-hit combo in Brawl Buddies', rule: f => featVal_(f, 'brawl-buddies', 'combo') >= 10 },
  { id: 'bb_sky', name: 'Sky Juggler', icon: '🌟', hint: 'Juggle your buddy 5 bounces in the air in Brawl Buddies', rule: f => featVal_(f, 'brawl-buddies', 'juggle') >= 5 },
  { id: 'bb_perfect', name: 'Untouchable', icon: '✨', hint: 'Win a Brawl Buddies round without being bonked once', rule: f => featVal_(f, 'brawl-buddies', 'perfects') >= 1 },
  { id: 'bb_legend', name: 'Brawl Legend', icon: '💀', hint: 'Beat 💀 Hardcore in Brawl Buddies', rule: (f, x) => (x.cleared['brawl-buddies'] || 0) >= 6 },
  { id: 'bb_grapple', name: 'Grapple Master', icon: '🤼', hint: 'Land 25 grapples in Brawl Buddies', rule: f => featVal_(f, 'brawl-buddies', 'grabs') >= 25 },
  { id: 'bb_tagteam', name: 'Tag Team Captain', icon: '🔁', hint: 'Tag your buddies in 25 times in Brawl Buddies', rule: f => featVal_(f, 'brawl-buddies', 'tags') >= 25 },
  { id: 'bv_t1', name: 'Playground Protector', icon: '🛝', hint: 'Finish Brawenture Tale 1 — Playground Rumble', rule: f => featVal_(f, 'brawenture', 't1') >= 1 },
  { id: 'bv_t2', name: 'Candy Guardian', icon: '🍭', hint: 'Finish Brawenture Tale 2 — Candy Factory Defense', rule: f => featVal_(f, 'brawenture', 't2') >= 1 },
  { id: 'bv_t3', name: 'Castle Climber', icon: '🏰', hint: 'Finish Brawenture Tale 3 — Castle Climb', rule: f => featVal_(f, 'brawenture', 't3') >= 1 },
  { id: 'bv_t4', name: 'Zombie Hugger', icon: '🧟', hint: 'Finish Brawenture Tale 4 — Zombie Crawl', rule: f => featVal_(f, 'brawenture', 't4') >= 1 },
  { id: 'bv_t5', name: 'Town Defender', icon: '👾', hint: 'Finish Brawenture Tale 5 — Monster Outbreak', rule: f => featVal_(f, 'brawenture', 't5') >= 1 },
  { id: 'bv_t6', name: 'Sea Rescuer', icon: '🧜', hint: 'Finish Brawenture Tale 6 — Undersea Rescue', rule: f => featVal_(f, 'brawenture', 't6') >= 1 },
  { id: 'bv_hero', name: 'Family Hero', icon: '🦸', hint: 'Finish all 6 Brawenture tales', rule: f => ['t1', 't2', 't3', 't4', 't5', 't6'].every(k => featVal_(f, 'brawenture', k) >= 1) },
  { id: 'pp_perfect', name: 'Perfect Poser', icon: '💯', hint: 'Get a 95% pose in Pose Party', rule: f => featVal_(f, 'pose-party', 'perfect') >= 1 },
  { id: 'pp_speed', name: 'Lightning Poser', icon: '⚡', hint: 'Match 15 poses in one Pose Party Speed round', rule: f => featVal_(f, 'pose-party', 'speedBest') >= 15 },
  { id: 'pp_star', name: 'Pose Superstar', icon: '🌟', hint: 'Match 150 poses in Pose Party', rule: f => featVal_(f, 'pose-party', 'poses') >= 150 },
  { id: 'sb_rally', name: 'Rally Machine', icon: '🔁', hint: 'Keep a 25-hit rally going in SlaBrall', rule: f => featVal_(f, 'sla-brall', 'rally') >= 25 },
  { id: 'sb_smash', name: 'Smash Captain', icon: '💥', hint: 'Hit 100 smashes in SlaBrall', rule: f => featVal_(f, 'sla-brall', 'smash') >= 100 },
  { id: 'sb_allcourt', name: 'All-Court Ace', icon: '🏓', hint: 'Win a match in all 5 SlaBrall sports', rule: f => ['slashot', 'slapoof', 'slaball', 'slapong', 'slawall'].every(k => featVal_(f, 'sla-brall', 'win_' + k) >= 1) },
  { id: 'sb_allcourt6', name: 'All-Court Legend', icon: '🏸', hint: 'Win a match in all 6 SlaBrall sports (with 🏸 SlaBam + the 🧱 squash room)', rule: f => ['slashot', 'slapoof', 'slaball', 'slapong', 'slabam', 'slawall'].every(k => featVal_(f, 'sla-brall', 'win_' + k) >= 1) },   // le-1 (the 5-sport All-Court Ace stays, nobody loses it)
  { id: 'sb_skysmash', name: 'Sky Smasher', icon: '🦘', hint: 'Hit 10 PERFECT jump smashes in SlaBrall', rule: f => featVal_(f, 'sla-brall', 'jumpPerfect') >= 10 },
  { id: 'sb_dive', name: 'Dive Master', icon: '🤸', hint: 'Make 10 dive saves in SlaBrall', rule: f => featVal_(f, 'sla-brall', 'diveSaves') >= 10 },
  { id: 'sb_golden', name: 'Golden Racket', icon: '⭐', hint: 'Score 5 points with a Legendary Shot', rule: f => featVal_(f, 'sla-brall', 'legend') >= 5 },
  { id: 'sb_champ', name: 'SlaBrall Champion', icon: '🏆', hint: 'Win a SlaBrall tournament', rule: f => featVal_(f, 'sla-brall', 'cups') >= 1 },
  { id: 'sb_cups', name: 'Cup Collector', icon: '🥇', hint: 'Win 5 SlaBrall tournaments', rule: f => featVal_(f, 'sla-brall', 'cups') >= 5 },
  { id: 'sci_rat', name: 'Lab Rat', icon: '🐀', hint: 'Run 10 tests in Sciencetory', rule: f => featVal_(f, 'sciencetory', 'tests') >= 10 },
  { id: 'sci_pilot', name: 'Test Pilot', icon: '🧑‍✈️', hint: 'Try all 12 ⚙️ Mechanic tests in Sciencetory', rule: f => featVal_(f, 'sciencetory', 'testKinds') >= 12 },
  { id: 'sci_super', name: 'Super Tester', icon: '🦸', hint: 'Try all 17 tests on your things in Sciencetory (12 strength + 5 science)', rule: f => featVal_(f, 'sciencetory', 'allKinds') >= 17 },   // 🧪 sc-4d
  { id: 'sci_guess', name: 'Hypothesis Hero', icon: '🎯', hint: 'Guess 20 test results right in Sciencetory', rule: f => featVal_(f, 'sciencetory', 'right') >= 20 },
  { id: 'sci_elem', name: 'Element Hunter', icon: '📇', hint: 'Collect 40 element cards in ⚗️ Sciencetory Chemistry', rule: f => featVal_(f, 'sciencetory', 'elements') >= 40 },   // ⚗️ sc-2a
  { id: 'sci_mol', name: 'Molecule Maker', icon: '⚛️', hint: 'Build 20 different molecules in ⚗️ Sciencetory Chemistry', rule: f => featVal_(f, 'sciencetory', 'compounds') >= 20 },
  { id: 'sci_atom', name: 'Atom Architect', icon: '⚛️', hint: 'Build 20 different atoms in ⚛️ Sciencetory Quantum', rule: f => featVal_(f, 'sciencetory', 'atoms') >= 20 },   // ⚛️ sc-2b
  { id: 'sci_part', name: 'Particle Pro', icon: '🔬', hint: 'Collect all 17 particle cards in 🔬 Sciencetory Particle', rule: f => featVal_(f, 'sciencetory', 'particles') >= 17 },   // 🔬 sc-2d
  { id: 'sci_heat', name: 'Heat Hero', icon: '🔥', hint: 'Finish 20 rounds in 🔥 Sciencetory Thermo', rule: f => featVal_(f, 'sciencetory', 'thermoRounds') >= 20 },   // 🔥 sc-3a
  { id: 'sci_spark', name: 'Spark Scientist', icon: '⚡', hint: 'Finish 20 rounds in ⚡ Sciencetory Electro', rule: f => featVal_(f, 'sciencetory', 'electroRounds') >= 20 },   // ⚡ sc-3b
  { id: 'sci_light', name: 'Light Bender', icon: '🌈', hint: 'Finish 20 rounds in 🌈 Sciencetory Optics', rule: f => featVal_(f, 'sciencetory', 'opticsRounds') >= 20 },   // 🌈 sc-3c
  { id: 'sci_sound', name: 'Sound Sleuth', icon: '🔊', hint: 'Finish 20 rounds in 🔊 Sciencetory Acoustics', rule: f => featVal_(f, 'sciencetory', 'acousticsRounds') >= 20 },   // 🔊 sc-3d
  { id: 'sci_rock', name: 'Rock Hound', icon: '🌍', hint: 'Finish 20 rounds in 🌍 Sciencetory Geo', rule: f => featVal_(f, 'sciencetory', 'geoRounds') >= 20 },   // 🌍 sc-4a
  { id: 'sci_body', name: 'Body Boffin', icon: '🧬', hint: 'Finish 20 rounds in 🧬 Sciencetory Bio', rule: f => featVal_(f, 'sciencetory', 'bioRounds') >= 20 },   // 🧬 sc-4b
  { id: 'sci_stars', name: 'Star Gazer', icon: '🌌', hint: 'Finish 20 rounds in 🌌 Sciencetory Cosmic', rule: f => featVal_(f, 'sciencetory', 'cosmicRounds') >= 20 },   // 🌌 sc-4c
  { id: 'sci_machine', name: 'Machine Master', icon: '🏗️', hint: 'Finish 20 Lift it! rounds (levers + pulleys) in ⚙️ Sciencetory Mechanic', rule: f => featVal_(f, 'sciencetory', 'machineRounds') >= 20 },   // ⚙️ sc-4d2
  { id: 'pk_eyes', name: 'Sharp Eyes', icon: '👀', hint: 'Find 50 differences in Pokadif', rule: f => featVal_(f, 'pokadif', 'found') >= 50 },
  { id: 'pk_eagle', name: 'Eagle Eye', icon: '🦅', hint: 'Finish 10 Pokadif pictures with no oops and no hint', rule: f => featVal_(f, 'pokadif', 'perfect') >= 10 },
  { id: 'pk_case', name: 'Case Closer', icon: '📁', hint: 'Solve 10 Pokadif cases', rule: f => featVal_(f, 'pokadif', 'cases') >= 10 },
  { id: 'pk_odd', name: 'Odd Spotter', icon: '🎯', hint: 'Find 30 odd ones in Pokadif', rule: f => featVal_(f, 'pokadif', 'odd') >= 30 },
  { id: 'pk_blink', name: 'Blink Master', icon: '👁️', hint: 'Find 30 changes in Pokadif Blink', rule: f => featVal_(f, 'pokadif', 'blinks') >= 30 },
  { id: 'pk_arc', name: 'Speed Sleuth', icon: '📸', hint: 'Finish a 15-picture Pokadif speed run (🌋 or 💀)', rule: f => featVal_(f, 'pokadif-arcade', 'pictures') >= 15 },
  { id: 'pk_cp', name: 'Checkpoint Champ', icon: '✅', hint: 'Reach 20 checkpoints in Pokadif Arcade', rule: f => featVal_(f, 'pokadif-arcade', 'checkpoints') >= 20 },
  { id: 'pk_sleuth', name: 'Master Sleuth', icon: '🕵️', hint: 'Close all 3 Pokadif case books (🧲 🦖 🐙)', rule: f => featVal_(f, 'pokadif-case', 'casebook') >= 3 },
  { id: 'pk_story', name: 'Case Cracker', icon: '📁', hint: 'Close a case in Pokadif Detective Adventure', rule: f => featVal_(f, 'pokadif-case', 'stories') >= 1 },
  { id: 'pk_lesson', name: 'Little Scientist', icon: '🎓', hint: 'Collect 3 lesson cards in Pokadif Detective Adventure', rule: f => featVal_(f, 'pokadif-case', 'lessons') >= 3 },
  { id: 'pk_quick', name: 'Lightning Lens', icon: '⚡', hint: 'Finish a Pokadif picture in 10 seconds', rule: f => { const q = featVal_(f, 'pokadif', 'quick'); return q > 0 && q <= 10; } },
  { id: 'bo_boot', name: 'Golden Boot', icon: '⚽', hint: 'Score 50 goals in BlasOff', rule: f => featVal_(f, 'blasoff', 'goals') >= 50 },   // ⚽ bo-1
  { id: 'bo_tricks', name: 'Trick Master', icon: '🌀', hint: 'Land 50 tricks in BlasOff', rule: f => featVal_(f, 'blasoff', 'tricks') >= 50 },
  { id: 'bo_volley', name: 'Volley Hero', icon: '🎯', hint: 'Hit 10 volleys in BlasOff (Space, Space, then K or J)', rule: f => featVal_(f, 'blasoff', 'volleys') >= 10 },
  { id: 'bo_voice', name: "Keeper's Voice", icon: '📣', hint: 'Shout your keeper to 10 saves in BlasOff', rule: f => featVal_(f, 'blasoff', 'shoutSaves') >= 10 },
  { id: 'bo_nutmeg', name: 'Nutmeg King', icon: '🥜', hint: 'Nutmeg 10 players in BlasOff (L when one stands right in front of you)', rule: f => featVal_(f, 'blasoff', 'nutmegs') >= 10 },   // 🏙️ bo-2b
  { id: 'bo_captain', name: 'Captain', icon: '👑', hint: 'Win a 👑 Family cup in BlasOff', rule: f => featVal_(f, 'blasoff', 'familyCups') >= 1 },   // 🏆 r4c
  { id: 'bo_cupking', name: 'Cup King', icon: '🏆', hint: 'Win 3 knockout cups in BlasOff', rule: f => featVal_(f, 'blasoff', 'cups') >= 3 },
  { id: 'bo_tale', name: 'Kick Tale Hero', icon: '📜', hint: 'Finish all 6 chapters of 📜 Kick Tale in BlasOff', rule: f => featVal_(f, 'blasoff', 'taleChapters') >= 6 },
  { id: 'pd_ace', name: 'Ace Driver', icon: '🚀', hint: 'Serve 10 aces in PyraDive', rule: f => featVal_(f, 'pyraspike', 'aces') >= 10 },
  { id: 'pd_dink', name: 'Ghost Dinker', icon: '🪶', hint: 'Set up 20 kills (assists) in PyraDive', rule: f => featVal_(f, 'pyraspike', 'assists') >= 20 },
  { id: 'pd_dunk', name: 'Spirit Dunker', icon: '💥', hint: 'Score 25 kills in PyraDive', rule: f => featVal_(f, 'pyraspike', 'kills') >= 25 },
  { id: 'pd_floor', name: 'Floor Guardian', icon: '🛡️', hint: 'Save 50 balls (digs + dives) in PyraDive', rule: f => featVal_(f, 'pyraspike', 'digs') >= 50 },
  { id: 'pd_wall', name: 'Wall Titan', icon: '🧱', hint: 'Stuff-block 10 dunks in PyraDive', rule: f => featVal_(f, 'pyraspike', 'stuffs') >= 10 },
  { id: 'pd_flame', name: 'Flame Starter', icon: '🔥', hint: 'Use 10 Pyra… moves in PyraDive', rule: f => featVal_(f, 'pyraspike', 'pyras') >= 10 },
  { id: 'pd_rally', name: 'Rally King / Queen', icon: '🔁', hint: 'Keep a 20-touch rally going in PyraDive', rule: f => featVal_(f, 'pyraspike', 'rally') >= 20 },
  { id: 'pd_trap', name: 'Sticky Feet', icon: '🦵', hint: 'Trap 30 balls in PyraStrike / PyraSpark', rule: f => featVal_(f, 'pyraspike', 'traps') >= 30 },
  { id: 'pd_pop', name: 'Pop Star', icon: '⬆️', hint: 'Pop the ball up 30 times in PyraSpark', rule: f => featVal_(f, 'pyraspike', 'pops') >= 30 },
  { id: 'pd_edge', name: 'Edge Lord', icon: '💥', hint: 'Hit 10 EDGE balls in PyraSpark', rule: f => featVal_(f, 'pyraspike', 'edges') >= 10 },
  { id: 'pd_feed', name: 'Toss Buddy', icon: '🤲', hint: 'Feed your teammate 20 serves in PyraStrike', rule: f => featVal_(f, 'pyraspike', 'feeds') >= 20 },
  { id: 'pd_hoop', name: 'Hoop Master', icon: '⭕', hint: 'Kick 15 balls through the hoop in Hoop Takraw', rule: f => featVal_(f, 'pyraspike', 'hoops') >= 15 },
  { id: 'pd_juggle', name: 'Juggle Star', icon: '🤹', hint: 'Keep it up 20 times in a row in 🤹 Juggle', rule: f => featVal_(f, 'pyraspike', 'streak_juggle') >= 20 },
  { id: 'pd_set', name: 'Sky Setter', icon: '🙌', hint: 'Set 50 balls in PyraDive', rule: f => featVal_(f, 'pyraspike', 'sets') >= 50 },
  { id: 'pd_bump', name: 'Perfect Passer', icon: '🤚', hint: 'Bump 50 balls in PyraSpike', rule: f => featVal_(f, 'pyraspike', 'bumps') >= 50 },
  { id: 'pd_dive', name: 'PyraDiver', icon: '🤸', hint: 'Make 15 diving saves in PyraDive', rule: f => featVal_(f, 'pyraspike', 'dives') >= 15 },
  { id: 'pd_spirit', name: 'Spirit Diver', icon: '🔥', hint: 'Call 5 creatures with a Spirit Dive', rule: f => featVal_(f, 'pyraspike', 'spirits') >= 5 },
  { id: 'pd_duo', name: 'Duo Spirit', icon: '🔥🔥', hint: 'Win 3 Spirit Duo Dives with a teammate', rule: f => featVal_(f, 'pyraspike', 'duos') >= 3 },
  { id: 'pd_trio', name: 'Trio Legend', icon: '🔥🔥🔥', hint: 'Make 2 Spirit Trio Dives with your team', rule: f => featVal_(f, 'pyraspike', 'trios') >= 2 },
  { id: 'pd_beast', name: 'Beast Keeper', icon: '📖', hint: 'Find 25 creatures for your Spirit Bestiary', rule: f => featVal_(f, 'pyraspike', 'beasts') >= 25 },
  { id: 'pd_master', name: 'Spirit Master', icon: '🐉', hint: 'Find all 50 creatures of the Spirit Bestiary', rule: f => featVal_(f, 'pyraspike', 'beasts') >= 50 },
  { id: 'pd_champ', name: 'PyraChamp', icon: '🏆', hint: 'Win a PyraDive cup', rule: f => featVal_(f, 'pyraspike', 'cups') >= 1 },
  { id: 'pd_captain', name: 'Captain Flame', icon: '👑', hint: 'Win the 👑 Family Cup in PyraDive', rule: f => featVal_(f, 'pyraspike', 'familyCups') >= 1 },
  { id: 'newcomer', name: 'Newcomer', icon: '🌱', hint: 'Everyone starts here', rule: () => true },
  { id: 'pb_jackpot', name: 'Jackpot Hunter', icon: '🎰', hint: 'Hit a Pinball jackpot', rule: f => featVal_(f, 'pinball', 'jackpots') >= 1 },
  { id: 'pb_royal', name: 'Jackpot Royalty', icon: '💰', hint: 'Hit 5 Pinball jackpots', rule: f => featVal_(f, 'pinball', 'jackpots') >= 5 },
  { id: 'pb_inferno', name: 'Combo Inferno', icon: '🔥', hint: 'Reach a ×10 combo (35 shots) in Pinball', rule: f => featVal_(f, 'pinball', 'maxCombo') >= 35 },
  { id: 'pb_multi', name: 'Multiball Maniac', icon: '🎱', hint: 'Start 10 multiballs', rule: f => featVal_(f, 'pinball', 'multiballs') >= 10 },
  { id: 'pb_realms', name: 'Ringmaster of Realms', icon: '🎪', hint: 'Visit all 3 Pinball bonus scenes', rule: f => featVal_(f, 'pinball', 'scene_carnival') >= 1 && featVal_(f, 'pinball', 'scene_castle') >= 1 && featVal_(f, 'pinball', 'scene_space') >= 1 },
  { id: 'pb_sharp', name: 'Sharpshooter', icon: '🎯', hint: 'Make 10 Pinball skill shots', rule: f => featVal_(f, 'pinball', 'skills') >= 10 },
  { id: 'pb_wizard', name: 'Pinball Wizard', icon: '🧙', hint: 'Score 100,000 in one Pinball game', rule: f => featVal_(f, 'pinball', 'topScore') >= 100000 },
  { id: 'hp_dodge', name: 'Dodge Master', icon: '😱', hint: 'Make 25 close calls in Dodgy Hopper', rule: f => featVal_(f, 'hopper', 'nearMiss') >= 25 },
  { id: 'hp_far', name: 'Marathon Hopper', icon: '🐸', hint: 'Hop 150 rows in one Dodgy Hopper game', rule: f => featVal_(f, 'hopper', 'bestRows') >= 150 },
  { id: 'hp_champ', name: 'Hopper Champion', icon: '👑', hint: 'Clear Dodgy Hopper Extreme', rule: (f, x) => x.cleared.hopper >= 5 },
  { id: 'tt_drift', name: 'Drift King', icon: '🌀', hint: 'Drift for 60 seconds in Turbo Trail', rule: f => featVal_(f, 'turbo', 'drift') >= 60 },
  { id: 'tt_rocket', name: 'Ramp Rocket', icon: '🦘', hint: 'Jump 30 times in Turbo Trail', rule: f => featVal_(f, 'turbo', 'jumps') >= 30 },
  { id: 'tt_champ', name: 'Turbo Champion', icon: '🏆', hint: 'Win the Extreme Turbo Trail race', rule: (f, x) => x.cleared.turbo >= 5 },
  { id: 'mm_elephant', name: 'Elephant Memory', icon: '🐘', hint: 'Finish 5 Memories Match boards with no misses', rule: f => featVal_(f, 'memory', 'perfect') >= 5 },
  { id: 'mm_streak', name: 'Streak Star', icon: '🔥', hint: 'Match 8 pairs in a row in Memories Match', rule: f => featVal_(f, 'memory', 'bestStreak') >= 8 },
  { id: 'mm_master', name: 'Memory Master', icon: '🧠', hint: 'Finish Memories Match Extreme', rule: (f, x) => x.cleared.memory >= 5 },
  { id: 'ws_master', name: 'Master Builder', icon: '🔨', hint: 'Build 10 things in the Furniture Workshop', rule: f => featVal_(f, 'workshop', 'made') >= 10 },
  { id: 'ws_fav', name: 'Crowd Favourite', icon: '🌟', hint: 'Get 8 stars on one thing in the Design Show', rule: f => featVal_(f, 'workshop', 'topStars') >= 8 },
  { id: 'ws_judge', name: 'Fair Judge', icon: '🗳️', hint: 'Vote for 15 things in the Design Show', rule: f => featVal_(f, 'workshop', 'votes') >= 15 },
  { id: 'pb_buddy', name: 'Best Buddies', icon: '🐒', hint: 'Fill your Pinball buddy meter 5 times', rule: f => featVal_(f, 'pinball', 'buddy') >= 5 },
  { id: 'ck_triple', name: 'Triple Hopper', icon: '🦘', hint: 'Make a triple jump in Checkers', rule: f => featVal_(f, 'checkers', 'triples') >= 1 || featVal_(f, 'checkers', 'megas') >= 1 },
  { id: 'ck_mega', name: 'Mega Leaper', icon: '⚡', hint: 'Make a MEGA jump (4+) in Checkers', rule: f => featVal_(f, 'checkers', 'megas') >= 1 },
  { id: 'ck_hop', name: 'Hop Legend', icon: '🐸', hint: 'Make 25 double jumps in Checkers', rule: f => featVal_(f, 'checkers', 'doubles') >= 25 },
  { id: 'ck_kingmaker', name: 'Kingmaker', icon: '👑', hint: 'Crown 20 Kings in Checkers', rule: f => featVal_(f, 'checkers', 'kings') >= 20 },
  { id: 'ck_champ', name: 'Checkers Champion', icon: '🏆', hint: 'Beat the Extreme Checkers bot', rule: (f, x) => x.cleared.checkers >= 5 },
  { id: 'cs_kid', name: 'Checkmate Kid', icon: '♚', hint: 'Checkmate a Chess bot', rule: f => featVal_(f, 'chess', 'mates') >= 1 },
  { id: 'cs_fork', name: 'Fork Master', icon: '🍴', hint: 'Make 10 forks in Chess', rule: f => featVal_(f, 'chess', 'forks') >= 10 },
  { id: 'cs_castle', name: 'Castle Keeper', icon: '🏰', hint: 'Castle 10 times in Chess', rule: f => featVal_(f, 'chess', 'castles') >= 10 },
  { id: 'cs_pawn', name: 'Pawn Whisperer', icon: '✨', hint: 'Promote 5 pawns in Chess', rule: f => featVal_(f, 'chess', 'promos') >= 5 },
  { id: 'cs_ninja', name: 'En Passant Ninja', icon: '🥷', hint: 'Take a pawn en passant', rule: f => featVal_(f, 'chess', 'enpassant') >= 1 },
  { id: 'cs_lightning', name: 'Lightning Mate', icon: '⚡', hint: 'Checkmate in under 20 moves', rule: f => featVal_(f, 'chess', 'fastMate') > 0 && featVal_(f, 'chess', 'fastMate') < 20 },
  { id: 'cs_gm', name: 'Grandmaster in Training', icon: '🧠', hint: 'Beat the Grand Bot (Chess Extreme)', rule: (f, x) => x.cleared.chess >= 5 },
  { id: 'all_round', name: 'All-Rounder', icon: '🌈', hint: 'Earn a badge in every big game', rule: (f, x) => x.allRound },
  { id: 'record', name: 'Record Breaker', icon: '🏅', hint: 'Hold a family record in any game', rule: (f, x) => x.record },
  { id: 'hc_first', name: 'Hardcore Hero', icon: '💀', hint: 'Beat a 💀 Hardcore level in any main game', rule: (f, x) => Object.keys(x.cleared).some(g => x.cleared[g] >= 6) },
  { id: 'hc_three', name: 'Unbreakable', icon: '🛡️', hint: 'Beat 💀 Hardcore in 3 different games', rule: (f, x) => Object.keys(x.cleared).filter(g => x.cleared[g] >= 6).length >= 3 },
  { id: 'hc_all', name: 'Legend of the Playground', icon: '🌋', hint: 'Beat 💀 Hardcore in 10 different main games', rule: (f, x) => Object.keys(x.cleared).filter(g => x.cleared[g] >= 6).length >= 10 },
  { id: 'mq_whiz', name: 'Number Whiz', icon: '🧮', hint: 'Get 250 Math Quest answers right', rule: f => featVal_(f, 'math-quest', 'correct') >= 250 },
  { id: 'mq_streak', name: 'Streak Master', icon: '🔥', hint: 'Answer 15 Math Quest questions in a row', rule: f => featVal_(f, 'math-quest', 'bestStreak') >= 15 },
  { id: 'mq_champ', name: 'Math Champion', icon: '🏅', hint: 'Pass Math Quest Extreme', rule: (f, x) => (x.cleared['math-quest'] || 0) >= 5 },
  { id: 'mq_words', name: 'Word Wizard', icon: '🔤', hint: 'Get 100 Math Quest Word Sums right', rule: f => featVal_(f, 'math-quest', 'wordRight') >= 100 },   // ➗ mq-w1
  { id: 'mq_thai', name: 'Thai Number Reader', icon: '🐘', hint: 'Get 100 Math Quest เลขคำไทย sums right', rule: f => featVal_(f, 'math-quest', 'thaiRight') >= 100 },   // ➗ mq-w1
  { id: 'mq_typer', name: 'Pad Pro', icon: '⌨️', hint: 'Type 100 right answers on the Math Quest number pad', rule: f => featVal_(f, 'math-quest', 'typedRight') >= 100 },   // ➗ mq-w1
  { id: 'mq_story', name: 'Story Solver', icon: '📖', hint: 'Solve 50 Math Quest story problems (📖 English or 📜 ไทย)', rule: f => featVal_(f, 'math-quest', 'storyRight') >= 50 },   // ➗ mq-w2
  { id: 'mq_trick', name: 'Trick Spotter', icon: '🕵️', hint: 'Spot 25 Math Quest trick questions (🤔 English or 🙃 ไทย)', rule: f => featVal_(f, 'math-quest', 'trickRight') >= 25 },   // ➗ mq-w3
  { id: 'mq_test', name: 'Test Ace', icon: '📝', hint: 'Get 50 Math Quest test questions right (📝 Test Practice or 📝 ข้อสอบ)', rule: f => featVal_(f, 'math-quest', 'testRight') >= 50 },   // ➗ mq-t1
  { id: 'mq_detective', name: 'Maths Detective', icon: '🔍', hint: 'Find 25 mistakes in Math Quest 🔍 Find the mistake', rule: f => featVal_(f, 'math-quest', 'fixRight') >= 25 },   // ➗ mq-w4
  { id: 'mq_ears', name: 'Sharp Ears', icon: '🎧', hint: 'Get 50 Math Quest sums right just by listening (🎧 Listen or 👂 ฟังโจทย์)', rule: f => featVal_(f, 'math-quest', 'listenRight') >= 50 },   // ➗ mq-w5
];

/* ============ 📏 PP_THEMES_ · SNAKE_WORLDS_ · SNAKE_GAMES_ + their hidden FEAT_DEFS rows (from Code.gs) ============ */
// 🐍 Snakize skins (plan 11y round 4): per-world evolution from hidden per-world feats, summed over the 3 boards.
// ⬛ Polyplot 📖 field journal: jc_<theme> = field types caught there (calm, energetic, lazy, enraged + any hidden one = 5 → that theme's 🐾 pet)
const PP_THEMES_ = ['dino', 'sea', 'dance', 'robot', 'space', 'sky', 'hunter'];
PP_THEMES_.forEach(t => { FEAT_DEFS['polyplot']['jc_' + t] = { name: 'Journal ' + t, icon: '📖', kind: 'max', hidden: true }; FEAT_DEFS['polyplot']['jt_' + t] = { name: 'Caught in ' + t, icon: '📖', kind: 'max', hidden: true }; });
const SNAKE_WORLDS_ = ['dino', 'sea', 'dance', 'robot', 'space', 'sky'];
const SNAKE_GAMES_ = ['snakeast', 'snakigate', 'snakastle'];
SNAKE_GAMES_.forEach(g => SNAKE_WORLDS_.forEach(w => {
  FEAT_DEFS[g]['g_' + w] = { name: 'Games in ' + w, icon: '🎮', kind: 'sum', hidden: true };
  FEAT_DEFS[g]['f_' + w] = { name: 'Food in ' + w, icon: '🍎', kind: 'sum', hidden: true };
  FEAT_DEFS[g]['l_' + w] = { name: 'Longest in ' + w, icon: '🐍', kind: 'max', hidden: true };
  FEAT_DEFS[g]['w_' + w] = { name: 'Best win in ' + w, icon: '🏆', kind: 'max', hidden: true };
}));

/* ============ 📏 SNAKE_STEP_RULES_ · SNAKE_STEP_HOW_ · SNAKE_TYPE_RULES_ (from Code.gs) ============ */
// steps per world: 0 Plain (free) · 1 Pattern (5 games) · 2 Light stripes (300 food) · 3 Armor (win Hard) · 4 Fuel (length 60) · 5 Glow (win Extreme) · 6 Shadow (win Hardcore)
const SNAKE_STEP_RULES_ = [() => true, (f, w) => snakeFeat_(f, 'g_' + w) >= 5, (f, w) => snakeFeat_(f, 'f_' + w) >= 300, (f, w) => snakeFeat_(f, 'w_' + w, 'max') >= 4, (f, w) => snakeFeat_(f, 'l_' + w, 'max') >= 60, (f, w) => snakeFeat_(f, 'w_' + w, 'max') >= 5, (f, w) => snakeFeat_(f, 'w_' + w, 'max') >= 6];
const SNAKE_STEP_HOW_ = ['Free', 'Play 5 games in this world', 'Eat 300 food in this world', 'Win a Hard level in this world', 'Grow to 60 long in this world', 'Win an Extreme level in this world', 'Win 💀 Hardcore in this world'];
const SNAKE_TYPE_RULES_ = [
  ['garden', 'Free', () => true],
  ['python', 'Play 10 Snakize games', f => snakeFeat_(f, 'games') >= 10],
  ['rattle', 'Use 20 skills', f => snakeFeat_(f, 'skills') >= 20],
  ['cobra', 'Eat 20 golden food in Snakeast', f => featVal_(f, 'snakeast', 'golds') >= 20],
  ['anaconda', 'Grow to 40 long', f => snakeFeat_(f, 'longest', 'max') >= 40],
  ['viper', 'Pop 5 snakes in Snakigate', f => featVal_(f, 'snakigate', 'popped') >= 5],
  ['seasnake', 'Own 40 % land in Snakastle', f => featVal_(f, 'snakastle', 'land') >= 40],
  ['coral', 'Win 3 family duels', f => snakeFeat_(f, 'duelWins') >= 3],
  ['boa', 'Win a Hard level in any Snakize mode', f => SNAKE_WORLDS_.some(w => snakeFeat_(f, 'w_' + w, 'max') >= 4)],
  ['titanoboa', 'Finish Snaketale chapter 1 (🦖)', f => featVal_(f, 'snaketale', 'chapters') >= 1],
  ['seaserpent', 'Finish Snaketale chapter 2 (🐙)', f => featVal_(f, 'snaketale', 'chapters') >= 2],
  ['conga', 'Finish Snaketale chapter 3 (🪩)', f => featVal_(f, 'snaketale', 'chapters') >= 3],
  ['mecha', 'Finish Snaketale chapter 4 (🤖)', f => featVal_(f, 'snaketale', 'chapters') >= 4],
  ['comet', 'Finish Snaketale chapter 5 (🪐)', f => featVal_(f, 'snaketale', 'chapters') >= 5],
  ['feather', 'Finish Snaketale chapter 6 (☁️)', f => featVal_(f, 'snaketale', 'chapters') >= 6]
];

/* ============ 📏 W_ (from Code.gs) ============ */
const W_ = {
  lvl: (g, n, label) => ({ how: 'Pass ' + label + ' ' + MAZE_LEVEL_NAMES[n - 1], r: x => (x.cleared[g] || 0) >= n }),
  mini: (g, n, label) => ({ how: 'Reach ' + label + ' stage ' + (n + 1), r: x => (x.mini[g] || 0) >= n }),
  score: (g, n, label) => ({ how: 'Score ' + Number(n).toLocaleString() + ' in ' + label, r: x => (x.best[g] ? x.best[g].score : 0) >= n }),
  time: (g, s, label) => ({ how: 'Finish ' + label + ' in under ' + Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2), r: x => x.best[g] && x.best[g].time > 0 && x.best[g].time <= s }),
  feat: (g, s, n, how) => ({ how: how, r: x => featVal_(x.f, g, s) >= n }),
  total: n => ({ how: 'Pass ' + n + ' levels in any games', r: x => x.levels >= n }),
  miles: n => ({ how: 'Reach ' + n + ' 🐾 Adventure miles', r: x => (x.miles || 0) >= n }),
  hardcore: n => ({ how: 'Beat ' + n + ' 💀 Hardcore level' + (n > 1 ? 's' : '') + ' (any games)', r: x => (x.hardcores || 0) >= n }),
  extreme: n => ({ how: 'Pass ' + n + ' Extreme level' + (n > 1 ? 's' : '') + ' (any games)', r: x => x.extremes >= n }),
  badges: n => ({ how: 'Earn ' + n + ' badges', r: x => x.badges >= n }),
  titles: n => ({ how: 'Earn ' + n + ' Title' + (n > 1 ? 's' : ''), r: x => x.titles >= n }),
  days: n => ({ how: 'Play on ' + n + ' different days', r: x => x.days >= n }),
};

// 👑 ar-r2-6b: [feat, hardest level (1 🌱 … 6 💀), side, level name] — the Realm Leaders ways
const REALM_LEAD_ = [['topRaptor', 1, '🦖 Raptor Ridge', ''], ['topBolt', 1, '🤖 Bolt Works', ''], ['topKitchen', 3, '🍳 Kitchen Crew', '🔦 Intermediate'], ['topHorde', 4, '🍽️ Hungry Horde', '⚡ Hard']];
// 🔬 iw-r13: the 🖼️ ImaWord Inventor set ways (in order — see the 'inventor' row)
const INVENTOR_WAYS_ = [W_.lvl('imaword', 1, '🖼️ ImaWord'), W_.feat('imaword', 'words', 50, 'Make 50 words in 🖼️ ImaWord'), W_.feat('imaword', 'inventions', 5, 'Invent 5 things in ✏️ ImaWord Inventor Lab'),
  W_.feat('imaword', 'chain', 5, 'Make a 5-word 🔗 Word Chain in 🖼️ ImaWord'), W_.lvl('imaword', 6, '🖼️ ImaWord')];
/* ============ 📏 ITEM_LINES (from Code.gs) ============ */
const ITEM_LINES = [
  // 🔢 GeoScout + ➗ Algebros number looks (looks only; NumberSkins.html draws them; picked per player sp_numberskin:<Name>; Journey chapters unlock them too)
  { id: 'numberskin', name: 'Number looks', icon: '🎨', slot: 'numberskin', game: 'geoscout', soon: 'Used on 🔢 GeoScout number blocks AND ➗ Algebros tiles — pick it on their menus', steps: ['Candy Pops', 'Mini Monsters', 'Pixel Pals', 'Gem Stones', 'Lava Rocks', 'Royal Gold'],
    ways: [W_.feat('geoscout', 'snaps', 20, 'Snap 20 blocks together in GeoScout'), W_.feat('number-board', 'equations', 20, 'Make 20 number sentences in Algebros'), W_.feat('geoscout', 'balances', 20, 'Balance the scale 20 times in GeoScout'),
      W_.feat('geoscout', 'counts', 50, 'Make 50 numbers in GeoScout'), W_.feat('number-board', 'equations', 100, 'Make 100 number sentences in Algebros'), W_.feat('geoscout', 'battleWins', 5, 'Win 5 GeoScout Tower battles')] },
  // 🔤 GeoRead + Lettercraft letter looks (looks only; LetterSkins.html draws them; picked per player sp_letterskin:<Name>)
  { id: 'letterskin', name: 'Letter looks', icon: '🎨', slot: 'letterskin', game: 'georead', soon: 'Used on 🔤 GeoRead letter boxes AND 🔤 Lettercraft tiles — pick it on their menus', steps: ['Candy', 'Wood blocks', 'Jelly', 'Galaxy', 'Gold', 'Rainbow'],
    ways: [W_.feat('georead', 'blends', 20, 'Blend 20 words in GeoRead'), W_.feat('word-board', 'words', 20, 'Make 20 words in Lettercraft'), W_.feat('georead', 'built', 20, 'Build 20 words in GeoRead'),
      W_.feat('georead', 'stories', 5, 'Read 5 GeoRead stories'), W_.feat('word-board', 'words', 100, 'Make 100 words in Lettercraft'), W_.feat('georead', 'sounds', 40, 'Find 40 letter sounds in GeoRead')] },
  // 🂠 WisDeck card backs (looks only; the best one you own is the back of your face-down cards; painted by drawWisBack in WisDeck + Collection)
  { id: 'wdback', name: 'Card backs', icon: '🂠', slot: 'wdback', game: 'wisdeck', soon: 'Used in 🃏 WisDeck — the back of your face-down cards', steps: ['Night owl', 'Jungle', 'Deep sea', 'Lava', 'Candy', 'Galaxy', 'Golden', 'Rainbow'],
    ways: [W_.feat('wisdeck', 'cards', 10, 'Win 10 WisDeck cards'), W_.feat('wisdeck', 'right', 50, '50 right quiz answers'), W_.feat('wisdeck', 'daily', 3, 'Play 3 📅 daily decks'), W_.feat('wiscount', 'wins', 3, 'Win 3 🔢 WisCount matches'),
      W_.feat('wisjack', 'wins', 3, 'Win 3 🂡 WisJack matches'), W_.feat('wisdeck', 'buzzWins', 2, 'Win 2 🔔 WisBuzz games'), W_.feat('wisdeck', 'fullCats', 1, 'Fill a whole category 🎓'), W_.feat('wisdeck', 'cards', 300, 'Win 300 WisDeck cards')] },
  // 🎓 WisDeck professor costume: one step per full category in the 📖 deck book (drawn in AvatarKit costumeLook 'professor'; the quiz podium borrows step 2)
  { id: 'professor', name: 'Professor', icon: '🎓', slot: 'costume', game: 'wisdeck', steps: ['Mortarboard', 'Professor gown', 'Book of facts', 'Golden owl pin', 'Grand professor'],
    ways: [[1, 'Fill 1 WisDeck category (all its cards)'], [2, 'Fill 2 WisDeck categories'], [3, 'Fill 3 WisDeck categories'], [5, 'Fill 5 WisDeck categories'], [8, 'Fill 8 WisDeck categories']].map(w => W_.feat('wisdeck', 'fullCats', w[0], w[1])) },
  // 👀🧠 Eyes Brain Riot keypad skins (looks only; picked per device sp_eyesbrain_pad:<Name>; the page + Collection draw them from EBR_PADS)
  { id: 'ebrpad', name: 'Brain keypads', icon: '🔢', slot: 'ebrpad', game: 'eyes-brain', soon: 'Used in 👀🧠 Eyes Brain Riot — pick your keypad on the level screen', steps: ['Candy', 'Wood blocks', 'Lava stone', 'Ice', 'Neon', 'Jelly', 'Galaxy', 'Gold', 'Rainbow', 'Crystal'],
    ways: [W_.feat('eyes-brain', 'games', 3, 'Play 3 Eyes Brain Riot games'), W_.feat('eyes-brain', 'digits', 100, 'Remember 100 digits'), W_.feat('eyes-brain', 'perfects', 10, '10 perfect rounds'), W_.feat('eyes-brain', 'bestCombo', 4, 'A 🔥 combo of 4'),
      W_.feat('eyes-brain', 'riots', 2, '2 🧠 brain riots'), W_.feat('eyes-brain', 'challenge', 8, '🏔️ Challenge: remember 8 digits'), W_.feat('eyes-brain', 'daily', 3, 'Play 3 🎯 daily family numbers'), W_.feat('eyes-brain', 'digits', 1000, 'Remember 1,000 digits'),
      W_.lvl('eyes-brain', 4, 'Eyes Brain Riot'), W_.feat('eyes-brain', 'longest', 12, '🏅 Brain level 12 (a 12-digit number, perfect)')] },
  // ⬛ Polyplot line trails (looks only, picked per device sp_polyplot_trail:<Name>, painted by AvatarKit drawPolyTrail) + 🐾 one journal pet per theme (catch its 5 field types)
  { id: 'polytrail', name: 'Line trails', icon: '🖍️', slot: 'polytrail', game: 'polyplot', soon: 'Used in ⬛ Polyplot — pick your trail in the setup', steps: ['Rainbow chalk', 'Glow paint', 'Lava line', 'Ocean wave', 'Vine rope', 'Star dust', 'Zebra stripes', 'Neon pulse', 'Gold leaf', 'Prism'],
    ways: [W_.feat('polyplot', 'games', 3, 'Play 3 Polyplot games'), W_.feat('polyplot', 'boxes', 50, 'Close 50 shapes in Polyplot'), W_.feat('polyplot', 'wins', 3, 'Win 3 Polyplot games'), W_.feat('polyplot', 'chains3', 5, 'Close 3+ shapes in one turn 5 times'), W_.feat('polyplot', 'catches', 20, 'Catch 20 creatures in 🏹 Hunt'),
      W_.feat('polyplot', 'coins', 100, 'Collect 100 coins in Polyplot'), W_.feat('polyplot', 'built', 10, 'Build 10 things in 🏰 Fortiplot'), W_.feat('polyplot', 'bestWave', 10, 'Hold 10 waves in 🛡️ co-op'), W_.feat('polyplot', 'hidden', 3, 'Find 3 hidden creatures'), W_.lvl('polyplot', 5, 'Polyplot')] },
  { id: 'pppet_dino', name: 'Dino journal pet', icon: '🦕', slot: 'pet', game: 'polyplot', computed: true, steps: ['Leafy Longneck egg', 'Leafy Longneck', 'Leafy Longneck champion'], ways: [W_.feat('polyplot', 'jc_dino', 3, 'Polyplot 📖 🦖 Dino journal: catch 3 field creature types (egg)'), W_.feat('polyplot', 'jc_dino', 5, 'Polyplot 📖 🦖 Dino journal: the 4 field creatures + a hidden one'), W_.feat('polyplot', 'jt_dino', 25, 'Catch 25 creatures in 🦖 Dino (Polyplot)')] },
  { id: 'pppet_sea', name: 'Aquarium journal pet', icon: '🐢', slot: 'pet', game: 'polyplot', computed: true, steps: ['Shelly Turtle egg', 'Shelly Turtle', 'Shelly Turtle champion'], ways: [W_.feat('polyplot', 'jc_sea', 3, 'Polyplot 📖 🐙 Aquarium journal: catch 3 field creature types (egg)'), W_.feat('polyplot', 'jc_sea', 5, 'Polyplot 📖 🐙 Aquarium journal: the 4 field creatures + a hidden one'), W_.feat('polyplot', 'jt_sea', 25, 'Catch 25 creatures in 🐙 Aquarium (Polyplot)')] },
  { id: 'pppet_dance', name: 'Dance Hall journal pet', icon: '🦩', slot: 'pet', game: 'polyplot', computed: true, steps: ['Disco Flamingo egg', 'Disco Flamingo', 'Disco Flamingo champion'], ways: [W_.feat('polyplot', 'jc_dance', 3, 'Polyplot 📖 🪩 Dance Hall journal: catch 3 field creature types (egg)'), W_.feat('polyplot', 'jc_dance', 5, 'Polyplot 📖 🪩 Dance Hall journal: the 4 field creatures + a hidden one'), W_.feat('polyplot', 'jt_dance', 25, 'Catch 25 creatures in 🪩 Dance Hall (Polyplot)')] },
  { id: 'pppet_robot', name: 'Robot Time journal pet', icon: '🐌', slot: 'pet', game: 'polyplot', computed: true, steps: ['Gear Snail egg', 'Gear Snail', 'Gear Snail champion'], ways: [W_.feat('polyplot', 'jc_robot', 3, 'Polyplot 📖 🤖 Robot Time journal: catch 3 field creature types (egg)'), W_.feat('polyplot', 'jc_robot', 5, 'Polyplot 📖 🤖 Robot Time journal: the 4 field creatures + a hidden one'), W_.feat('polyplot', 'jt_robot', 25, 'Catch 25 creatures in 🤖 Robot Time (Polyplot)')] },
  { id: 'pppet_space', name: 'Space journal pet', icon: '🦄', slot: 'pet', game: 'polyplot', computed: true, steps: ['Star Pony egg', 'Star Pony', 'Star Pony champion'], ways: [W_.feat('polyplot', 'jc_space', 3, 'Polyplot 📖 🪐 Space journal: catch 3 field creature types (egg)'), W_.feat('polyplot', 'jc_space', 5, 'Polyplot 📖 🪐 Space journal: the 4 field creatures + a hidden one'), W_.feat('polyplot', 'jt_space', 25, 'Catch 25 creatures in 🪐 Space (Polyplot)')] },
  { id: 'pppet_sky', name: 'Sky Temple journal pet', icon: '🕊️', slot: 'pet', game: 'polyplot', computed: true, steps: ['Cloud Dove egg', 'Cloud Dove', 'Cloud Dove champion'], ways: [W_.feat('polyplot', 'jc_sky', 3, 'Polyplot 📖 ☁️ Sky Temple journal: catch 3 field creature types (egg)'), W_.feat('polyplot', 'jc_sky', 5, 'Polyplot 📖 ☁️ Sky Temple journal: the 4 field creatures + a hidden one'), W_.feat('polyplot', 'jt_sky', 25, 'Catch 25 creatures in ☁️ Sky Temple (Polyplot)')] },
  { id: 'pppet_hunter', name: 'Monster Hunter journal pet', icon: '🦌', slot: 'pet', game: 'polyplot', computed: true, steps: ['Forest Deer egg', 'Forest Deer', 'Forest Deer champion'], ways: [W_.feat('polyplot', 'jc_hunter', 3, 'Polyplot 📖 🏹 Monster Hunter journal: catch 3 field creature types (egg)'), W_.feat('polyplot', 'jc_hunter', 5, 'Polyplot 📖 🏹 Monster Hunter journal: the 4 field creatures + a hidden one'), W_.feat('polyplot', 'jt_hunter', 25, 'Catch 25 creatures in 🏹 Monster Hunter (Polyplot)')] },
  { id: 'explorer', name: 'Explorer', icon: '🧭', slot: 'costume', game: 'maze', steps: ['Safari hat', 'Explorer backpack', 'Binoculars', 'Torch', 'Jungle explorer outfit'], ways: [1, 2, 3, 4, 5].map(n => W_.lvl('maze', n, 'Maze')) },
  { id: 'builder', name: 'Builder', icon: '⛑️', slot: 'costume', game: 'stacking-sim', steps: ['Hard hat', 'Tool belt', 'Hammer', 'Hi-vis vest', 'Master builder'], ways: [1, 2, 3, 4, 5].map(n => W_.lvl('stacking-sim', n, 'Stack It!')) },
  { id: 'robot', name: 'Robot buddy', icon: '🤖', slot: 'pet', game: 'robot-adventure', steps: ['Tiny bot', 'Rolling bot', 'Drone', 'Robo-dog', 'Mech buddy'], ways: [1, 2, 3, 4, 5].map(n => W_.lvl('robot-adventure', n, 'Code the Robot')).concat([1, 2, 3, 4].map(n => W_.mini('code-robot', n, 'mini Code the Robot'))) },
  { id: 'checkers', name: 'Checkers style', icon: '🔴', slot: 'costume', game: 'checkers', steps: ['Checker hat', 'Checker shirt', 'Checker pants', 'Checkerboard', 'King of the board'], ways: [1, 2, 3, 4, 5].map(n => W_.lvl('checkers', n, 'Checkers')) },
  { id: 'chesspillow', name: 'Chess pillows', icon: '♟️', slot: 'hand', game: 'chess', steps: ['Pawn pillow', 'Knight pillow', 'Bishop pillow', 'Rook pillow', 'Queen pillow', 'King pillow'], ways: [1, 2, 3, 4, 5].map(n => W_.lvl('chess', n, 'Chess')).concat([W_.feat('chess', 'mates', 1, 'Checkmate a Chess bot')]) },
  { id: 'hero', name: 'Super hero', icon: '🦸', slot: 'costume', game: 'pinball', steps: ['Hero mask', 'Hero cape', 'Power gloves & boots', 'Super suit', 'Hover hero', 'Legend aura'], ways: [1, 2, 3, 4, 5].map(n => W_.lvl('pinball', n, 'Pinball')).concat([W_.score('pinball', 100000, 'Pinball')]) },
  { id: 'frog', name: 'Frog', icon: '🐸', slot: 'costume', game: 'hopper', steps: ['Frog cap', 'Frog hood', 'Frog suit', 'Tree frog', 'Frog prince'], ways: [1, 2, 3, 4, 5].map(n => W_.lvl('hopper', n, 'Dodgy Hopper')) },
  { id: 'racer', name: 'Racer', icon: '🏁', slot: 'costume', game: 'turbo', steps: ['Racing cap', 'Racing gloves', 'Racing helmet', 'Racing suit', 'Turbo champion'], ways: [1, 2, 3, 4, 5].map(n => W_.lvl('turbo', n, 'Turbo Trail')) },
  { id: 'cards', name: 'Magic cards', icon: '🃏', slot: 'hand', game: 'memory', steps: ['One card', 'Card pair', 'Card fan', 'Magic deck', 'Golden deck'], ways: [1, 2, 3, 4, 5].map(n => W_.lvl('memory', n, 'Memories Match')) },
  // ⚛️ Sciencetory atom looks (looks only — the element colour always stays; AtomSkins.html draws them; picked per player sp_atomskin:<Name>; Classic is free) · sc-2b
  { id: 'atomskin', name: 'Atom looks', icon: '⚛️', slot: 'atomskin', game: 'sciencetory', soon: 'Used on every atom in 🔬 Sciencetory ⚗️ Chemistry + ⚛️ Quantum — pick it on their lab screens', steps: ['Bubble', 'Jelly', 'Cartoon', 'Glow', 'Crystal', 'Planet', 'Electron cloud', 'Pixel', 'Galaxy'],
    ways: [W_.feat('sciencetory', 'elements', 2, 'Collect your first 2 element cards'), W_.feat('sciencetory', 'chemRounds', 1, 'Play a ⚗️ Chemistry round'), W_.feat('sciencetory', 'atoms', 3, 'Build 3 atoms in ⚛️ Quantum'),
      W_.feat('sciencetory', 'compounds', 5, 'Build 5 molecules'), W_.feat('sciencetory', 'elements', 25, 'Collect 25 element cards'), W_.feat('sciencetory', 'atoms', 10, 'Build 10 different atoms'),
      W_.feat('sciencetory', 'compounds', 15, 'Build 15 molecules'), W_.feat('sciencetory', 'elements', 50, 'Collect 50 element cards'), W_.feat('sciencetory', 'atoms', 25, 'Build 25 different atoms')] },
  // 🏓 Table looks (looks only; TableSkins.html draws them; picked per player sp_tableskin:<Name>; Classic is free; every board / stand / sign / frame crafted in 🏭 Artifactory is a table top too) · pd-4c
  { id: 'tableskin', name: 'Table looks', icon: '🏓', slot: 'tableskin', game: 'pyraspike', soon: 'Used on the ⚡ PyraSpark table in 🔥 PyraDive — pick it on the PyraDive setup screen', steps: ['Wood', 'Chalkboard', 'Candy', 'Marble', 'Ice', 'Lava', 'Neon grid', 'Gold', 'Galaxy', 'Rainbow'],
    ways: [W_.feat('pyraspike', 'm_sparksolo', 1, 'Win a ⚡ PyraSpark 1v1 game'), W_.feat('pyraspike', 'edges', 3, 'Hit 3 ⚡ EDGE balls'), W_.feat('pyraspike', 'm_party', 1, 'Win a 🌀 Spark Party'), W_.feat('pyraspike', 'traps', 15, 'Trap the ball 15 times'),
      W_.feat('pyraspike', 'm_zonehits', 1, 'Play 🎯 Zone Hits'), W_.feat('pyraspike', 'pops', 20, 'Pop the ball up 20 times'), W_.feat('pyraspike', 'm_sparkduo', 1, 'Win a ⚡ PyraSpark Duo game'), W_.feat('pyraspike', 'cups', 1, 'Win a 🏆 PyraDive cup'),
      W_.feat('pyraspike', 'edges', 15, 'Hit 15 ⚡ EDGE balls'), W_.feat('pyraspike', 'familyCups', 1, 'Win the 👑 Family Cup')] },
  // 🗡️ Flingdom javelins (fl-j2 · looks only — every javelin flies the same; JavSkins.html draws them; picked per player sp_javskin:<Name> on the Flingdom setup; 🏅 Classic + 🖌️ Mix my own are free). Steps + ways = JavSkins.WAYS order.
  { id: 'javskin', name: 'Javelins', icon: '🗡️', slot: 'javskin', game: 'flingdom', soon: 'Used in 🎯 Flingdom — tap 🗡️ next to your name on the setup page', steps: ['Lightning', 'Gold Medal', 'Royal Lance', 'Bamboo', 'Ice Spear', 'Rocket', 'Dragon', 'Naga', 'Rainbow'],
    ways: (() => { const w = [W_.feat('flingdom', 'perfects', 5, 'Get 5 ⭐ Perfects in 🎯 Flingdom'), W_.feat('flingdom', 'stars3', 1, 'Get your first ⭐⭐⭐ in 🎯 Flingdom'), W_.feat('flingdom', 'win4', 1, 'Win a 4-player 🎯 Flingdom meet'),
      W_.feat('flingdom', 'over20', 3, 'Throw past 20 m 3 times in 🎯 Flingdom'), W_.lvl('flingdom', 4, 'Flingdom'), W_.feat('flingdom', 'over30', 3, 'Throw past 30 m 3 times in 🎯 Flingdom'),
      W_.lvl('flingdom', 5, 'Flingdom'), W_.feat('flingdom', 'javBest', 35, 'Throw the javelin 35 m in 🎯 Flingdom')];
      w.push({ how: 'Own every other javelin', r: x => w.slice(0, 8).every(v => { try { return !!v.r(x); } catch (e) { return false; } }) }); return w; })() },
  // 🏹 Flingbow Bow Rack (fl-c4a · bows fly differently: speed · hold time · shake · reload — FlingdomEngine BOW / ThrowKit.BOWS; BowRack.html draws them; picked on the Flingdom setup 🏹 chips; 🏹 Short bow + the level's own bow are free). Steps + ways = BowRack.WAYS order.
  { id: 'bowrack', name: 'Bow Rack', icon: '🏹', slot: 'bowrack', game: 'flingdom', soon: 'Used in 🎯 Flingdom — 🏹 Flingbow: pick a bow on the setup page', steps: ['Longbow', 'Composite bow', 'Crossbow', 'Ballista'],
    ways: [W_.feat('flingbow', 'bowAvg', 7, 'Average 7 in a 🎯 Target round'), W_.feat('flingbow', 'gold50', 1, 'Hit a gold (9 or 10) at 50 m in 🎯 Target'), W_.feat('flingbow', 'goldEnds', 1, 'Shoot 3 golds in one 🎯 Target end'),
      W_.feat('flingbow', 'homeCleanHard', 3, 'Pass every ring in 3 🧭 Homing flights on 🔦 Intermediate or harder')] },
  { id: 'ballskin', name: 'Ball skins', icon: '🎱', slot: 'ball', game: 'pinball', soon: 'Used in 🎯 Pinball and 🏓 SlaBrall', steps: ['Colour ball', 'Chrome', 'Marble', '8-ball', 'Planet', 'Smiley', 'Disco', 'Stripes', 'Flames', 'Rainbow comet', 'Orange', 'Watermelon', 'Earth', 'Eyeball', 'Dino egg', 'Pearl', 'Moon', 'Donut', 'Snowball', 'Sun'],
    ways: [W_.feat('pinball', 'jackpots', 1, 'Hit a Pinball jackpot'), W_.feat('pinball', 'multiballs', 1, 'Start a Pinball multiball'), W_.feat('pinball', 'maxCombo', 10, 'Reach a 10-shot Pinball combo'), W_.feat('pinball', 'skills', 1, 'Make a Pinball skill shot'), W_.feat('pinball', 'scenes', 1, 'Visit a Pinball bonus scene'), W_.feat('pinball', 'boxes', 5, 'Open 5 Mystery Boxes'), W_.feat('pinball', 'chain', 5, 'Light 5 Lucky Lights in a row'), W_.feat('pinball', 'words', 3, 'Spell the top-lane word 3 times'), W_.score('pinball', 40000, 'Pinball'), W_.score('pinball', 150000, 'Pinball'), W_.lvl('sla-brall', 1, 'SlaBrall'), W_.lvl('sla-brall', 2, 'SlaBrall'), W_.lvl('sla-brall', 3, 'SlaBrall'), W_.lvl('sla-brall', 4, 'SlaBrall'), W_.lvl('sla-brall', 5, 'SlaBrall'), W_.feat('sla-brall', 'rally', 15, 'Keep a 15-hit SlaBrall rally'), W_.feat('sla-brall', 'aces', 5, 'Serve 5 aces in SlaBrall'), W_.feat('sla-brall', 'smash', 25, 'Hit 25 SlaBrall smashes'), W_.feat('sla-brall', 'powers', 10, 'Use 10 SlaBrall power-ups'), W_.feat('sla-brall', 'legend', 1, 'Score with a ⭐ Legendary Shot')] },
  { id: 'shapepillow', name: 'Shape pillows', icon: '🔷', slot: 'hand', game: 'stacking-sim', steps: ['Square pillow', 'Circle pillow', 'Triangle pillow', 'Heart pillow', 'Star pillow', 'Hexagon pillow', 'Crescent pillow', 'Rainbow trapezoid'], ways: [200, 400, 600, 800, 1000, 1200, 1500].map(n => W_.score('stacking-sim', n, 'Stack It!')).concat([W_.time('stacking-sim', 30, 'a Stack It! level')]) },
  { id: 'posecam', name: 'Pose cameras', icon: '📸', slot: 'hand', game: 'pose-party', steps: ['Instant camera', 'Video camera', 'Spotlight', 'Disco ball', 'Golden camera'],   // 📷 Pose Party (pose chat S2b-4)
    ways: [W_.feat('pose-party', 'poses', 10, 'Match 10 poses in Pose Party'), W_.lvl('pose-party', 2, 'Pose Party'), W_.feat('pose-party', 'danceBest', 2000, 'Score 2,000 in one 💃 Dance chain'),
      W_.feat('pose-party', 'booths', 3, 'Make 3 📸 Photo Booth pictures'), W_.lvl('pose-party', 5, 'Pose Party')] },
  { id: 'mathtools', name: 'Maths tools', icon: '🧮', slot: 'hand', game: 'math-quest', steps: ['Pencil', 'Ruler', 'Abacus', 'Calculator', 'Golden compass'], ways: [1, 2, 3, 4, 5].map(n => W_.lvl('math-quest', n, 'Math Quest')) },
  { id: 'dino', name: 'Dinosaur', icon: '🦖', slot: 'costume', game: 'any', steps: ['Dino egg hat', 'Hatchling hood', 'Baby dino', 'Raptor', 'Triceratops', 'T-rex'], ways: [2, 4, 7, 10, 15, 20].map(W_.total) },
  { id: 'sword', name: 'Laser sword', icon: '⚔️', slot: 'hand', game: 'checkers', steps: ['Blue laser sword', 'Green blade', 'Curved hilt', 'Purple blade', 'Crossguard hilt', 'Red blade', 'Double-blade staff', 'Gold blade', 'Spin glow', 'Rainbow blade'],
    parts: { blade: [['Blue', 1], ['Green', 2], ['Purple', 4], ['Red', 6], ['Gold', 8], ['Rainbow', 10]], hilt: [['Classic', 1], ['Curved', 3], ['Crossguard', 5], ['Double staff', 7]] },
    ways: [1, 2, 3, 4, 5].map(n => W_.lvl('checkers', n, 'Checkers')).concat([1, 2, 3, 4, 5].map(n => W_.lvl('chess', n, 'Chess'))) },
  { id: 'wings', name: 'Wings', icon: '🦋', slot: 'back', game: 'any', steps: ['Butterfly wings', 'Fairy wings', 'Bird wings', 'Bat wings', 'Dragon wings', 'Rainbow wings'], ways: [3, 6, 10, 15, 20, 30].map(W_.badges) },
  { id: 'board', name: 'Boards', icon: '🛹', slot: 'ride', game: 'trash-pointer', steps: ['Skateboard', 'Surfboard', 'Hoverboard', 'Rocket board'], ways: [2, 4, 7, 10].map(n => W_.mini('trash-pointer', n, 'Trash Pointer')) },
  { id: 'wand', name: 'Magic wand', icon: '🪄', slot: 'hand', game: 'color-match', steps: ['Stick wand', 'Star wand', 'Crystal wand', 'Wizard staff', 'Rainbow staff'], ways: [1, 2, 3, 4, 5].map(n => W_.mini('color-match', n, 'Color Match')) },
  { id: 'petegg', name: 'Pet egg', icon: '🥚', slot: 'pet', game: 'count-match', steps: ['Mystery egg', 'Cracking egg', 'Hatchling', 'Growing pet', 'Pet with a collar', 'Pet with a hat'], ways: [1, 2, 3, 4, 5].map(n => W_.mini('count-match', n, 'Count & Match')).concat([W_.days(5)]) },
  { id: 'music', name: 'Music', icon: '🎸', slot: 'hand', game: 'room', steps: ['Maracas', 'Guitar', 'Keytar', 'Drum'], ways: [10, 30, 60, 100].map(n => W_.feat('room', 'gestures', n, 'Do ' + n + ' moves in the Family Room')) },
  // 🔐 Crackaword 🗝️ Vault explorer set (cw-r3c; held items — AvatarKit drawHeldItem 'vaultkey')
  { id: 'vaultkey', name: 'Vault explorer', icon: '🗝️', slot: 'hand', game: 'crackaword', steps: ['Safe stethoscope', 'Explorer hat', 'Treasure gloves', 'Golden master key'],
    ways: [W_.feat('crackaword', 'cracked', 10, 'Crack 10 vaults in 🔐 Crackaword'), W_.feat('crackaword', 'chaseDoors', 5, 'Open 5 doors in one 🏦 Crackaword chase'), W_.feat('crackaword', 'rushBest', 5, 'Crack 5 vaults in one ⚡ Vault Rush'), W_.feat('crackaword', 'chaseDoors', 15, 'Catch Lockjaw: 15 doors in one ♾️ Endless Chase')] },
  // 🌀 SpellSpin 🧙 Spellcaster (ss-r4; drawn by AvatarKitSpell.html as page wear — rides the rig)
  { id: 'spellcaster', name: 'Spellcaster', icon: '🧙', slot: 'costume', game: 'spellspin', steps: ['Star hat', 'Starry cape', 'Spell-book belt', 'Moon robe', 'Grand Spellcaster'],
    ways: [W_.feat('spellspin', 'stops', 25, 'Bloom the 🌾 farm: clear Journey stop 25 in 🌀 SpellSpin'), W_.feat('spellspin', 'bonus', 50, 'Find 50 ✨ bonus words in 🌀 SpellSpin'), W_.feat('spellspin', 'storm', 40, 'Score 40 in one ⚡ Spell Storm'), W_.feat('spellspin', 'stops', 100, 'Clear Journey stop 100 in 🌀 SpellSpin'), W_.feat('spellspin', 'stops', 150, 'Bloom all 6 lands: Journey stop 150')] },
  // 🌡️ Closecret 🔍 Detective set (cc-r6; drawn by AvatarKitDetective.html as page wear — rides the rig)
  { id: 'detective', name: 'Detective set', icon: '🔍', slot: 'costume', game: 'closecret', steps: ['Magnifying glass', 'Detective cap', 'Trench coat', 'Sniffy badge'],
    ways: [W_.feat('closecret', 'found', 5, 'Find 5 secrets in 🌡️ Closecret'), W_.feat('closecret', 'daily', 3, 'Find 3 🌟 Daily Secrets in 🌡️ Closecret'), W_.feat('closecret', 'hidFound', 3, 'Hide 3 🕵️ secrets your family finds in 🌡️ Closecret'), W_.feat('closecret', 'found', 50, 'Find 50 secrets in 🌡️ Closecret')] },
  // 🖼️ ImaWord 🔬 Inventor set (iw-r13; drawn by AvatarKitInventor.html as page wear — rides the rig). The line counts ways IN ORDER (like 👑 realmlead), so each step asks for the ones before it too.
  { id: 'inventor', name: 'Inventor set', icon: '🔬', slot: 'costume', game: 'imaword', steps: ['Inventor goggles', 'Lab coat', 'Gadget backpack', 'Spark gloves', 'Master Inventor'],
    ways: INVENTOR_WAYS_.map((w, n) => ({ how: (n ? 'Then: ' : '') + w.how, r: x => INVENTOR_WAYS_.slice(0, n + 1).every(q => q.r(x)) })) },
  { id: 'monster', name: 'Monster', icon: '👾', slot: 'costume', game: 'any', steps: ['Monster horns', 'Furry hood', 'Furry suit', 'Big friendly monster'], ways: [1, 2, 3, 4].map(W_.extreme) },
  { id: 'snakeskin', name: 'Snake skins', icon: '🐍', slot: 'snakeskin', game: 'snakeast', computed: true, steps: ['Plain', 'Pattern', 'Light stripes', 'Armor', 'Fuel', 'Glow', 'Shadow colour'],   // 🐍 Snakize: each world evolves on its own — this line shows the best world
    ways: [0, 1, 2, 3, 4, 5, 6].map(k => ({ how: (k ? SNAKE_STEP_HOW_[k] : 'Free') + ' (any world)', r: x => snakeSkinsFor_(x.f).best > k })) },
  { id: 'snaketype', name: 'Snake types', icon: '🐉', slot: 'snaketype', game: 'snakeast', computed: true, steps: ['Garden snake', 'Python', 'Rattlesnake', 'King cobra', 'Anaconda', 'Viper', 'Sea snake', 'Coral snake', 'Boa', 'Titanoboa', 'Sea serpent', 'Conga dragon', 'Mecha viper', 'Comet serpent', 'Feathered serpent'],
    ways: SNAKE_TYPE_RULES_.map(t => ({ how: t[1], r: x => !!t[2](x.f) })) },
  { id: 'taleheroes', name: 'Tale heroes', icon: '📜', slot: 'costume', game: 'snakeast', steps: ['Dino Ranger', 'Deep-Sea Diver', 'Disco Star', 'Robo Pilot', 'Astronaut', 'Sky Knight'],   // 🐍 Snakize 📜 Snaketale: one theme costume per chapter (plan 11y)
    ways: [1, 2, 3, 4, 5, 6].map(n => W_.feat('snaketale', 'chapters', n, 'Finish Snaketale chapter ' + n + ' (' + ['🦖 Dino Jungle', '🐙 Aquarium', '🪩 Dance Hall', '🤖 Robot Time', '🪐 Space', '☁️ Sky Temple'][n - 1] + ')')) },
  // 👑 ar-r2-6b ⚔️ AvataRealm Realm Leaders: each step = a whole leader (AvatarKitRealm draws it everywhere, trims in your outfit colour). The line counts ways IN ORDER, so each leader asks for the ones before it too.
  { id: 'realmlead', name: 'Realm Leaders', icon: '👑', slot: 'costume', game: 'avatarealm', steps: ['Rex King', 'Robo Boss', 'Head Chef', 'Grand Gourmand'],
    ways: REALM_LEAD_.map((q, n) => ({ how: (n ? 'Then win' : 'Win') + ' a ⚔️ AvataRealm battle as ' + q[2] + (q[1] > 1 ? ' on ' + q[3] + '+' : ''), r: x => REALM_LEAD_.slice(0, n + 1).every(p => featVal_(x.f, 'avatarealm', p[0]) >= p[1]) })) },
  { id: 'zombie', name: 'Zombie', icon: '🧟', slot: 'costume', game: 'room', steps: ['Bandage', 'Zombie face', 'Torn clothes', 'Shuffling zombie'], ways: [10, 25, 50, 100].map(n => W_.feat('room', 'crawl', n, 'Belly-crawl ' + n + ' tiles in the Family Room')) },
  { id: 'colours', name: 'Colour schemes', icon: '🎨', slot: 'outfitColor', game: 'any', steps: ['Paint splash', 'Galaxy', 'Lava', 'Candy stripe', 'Neon', 'Camo', 'Gold', 'Rainbow'], ways: [W_.feat('app', 'looks', 1, 'Change your app look')].concat([1, 2, 3, 4, 5, 6, 7].map(W_.titles)) },
  { id: 'skins', name: 'Fun skins', icon: '✨', slot: 'skin', game: 'any', steps: ['Gold', 'Alien green', 'Ocean blue', 'Fairy lilac', 'Starry'], ways: [2, 4, 7, 10, 14].map(W_.days) },
  { id: 'medal', name: 'Medals', icon: '🥇', slot: 'neck', game: 'any', steps: ['Bronze medal', 'Silver medal', 'Gold medal'], ways: [10, 25, 50].map(W_.badges) },
  { id: 'trophy', name: 'Trophy', icon: '🏆', slot: 'hand', game: 'room', steps: ['Bronze trophy', 'Silver trophy', 'Gold trophy'], ways: [1, 5, 15].map(n => W_.feat('app', 'archive', n, 'Open the Achievement Archive ' + n + ' time' + (n > 1 ? 's' : ''))) },
  { id: 'pogo', name: 'Bouncy', icon: '🦘', slot: 'ride', game: 'room', steps: ['Spring shoes', 'Pogo stick', 'Rocket pogo'], ways: [25, 100, 250].map(n => W_.feat('room', 'jumps', n, 'Jump ' + n + ' times in the Family Room')) },
  { id: 'fashion', name: 'Fashion', icon: '👗', slot: 'outfit', game: 'any', steps: ['Crop top + high-waist jeans', 'Tee + cargo pants', 'Sweater + plaid skirt', 'Denim jacket + jeans', 'Cardigan + midi skirt', 'Summer co-ord', 'Oversized tee + joggers', 'Shirt dress', 'Jumpsuit', 'Varsity jacket + track pants'],
    ways: [W_.total(3), W_.days(3), W_.feat('room', 'visits', 3, 'Visit 3 family rooms'), W_.badges(8), W_.total(8), W_.titles(2), W_.feat('room', 'gestures', 40, 'Do 40 moves in the Family Room'), W_.days(8), W_.badges(20), W_.extreme(2)] },
  { id: 'hairstyles', name: 'Hair styles', icon: '💇', slot: 'hair', game: 'any', steps: ['Braids', 'Ponytail', 'Pigtails', 'Space buns', 'Afro', 'Rainbow hair'],
    ways: [W_.time('maze', 60, 'a Maze level'), W_.score('stacking-sim', 800, 'Stack It!'), W_.score('robot-adventure', 600, 'Code the Robot'), W_.score('checkers', 600, 'Checkers'), W_.score('chess', 600, 'Chess'), W_.score('pinball', 40000, 'Pinball')] },
  { id: 'furni', name: 'Room things', icon: '🛋️', slot: 'furni', game: 'room', steps: ['Trophy cabinet', 'Beanbag', 'Arcade machine', 'Aquarium', 'Dino lamp', 'Rocket bed', 'Slide', 'Disco ball'],
    ways: [W_.total(5), W_.feat('room', 'placed', 5, 'Put 5 things in My Room'), W_.total(10), W_.feat('room', 'gifts', 5, 'Send 5 gifts'), W_.feat('room', 'cleans', 3, 'Tidy 3 family rooms'), W_.feat('room', 'visits', 5, 'Visit 5 family rooms'), W_.total(20), W_.badges(25)] },
  { id: 'roomstyle', name: 'Room styles', icon: '🖼️', slot: 'roomstyle', game: 'room', steps: ['Star wallpaper', 'Jungle wallpaper', 'Castle stones', 'Galaxy floor', 'Candy floor'],
    ways: [W_.feat('room', 'visits', 1, 'Visit a family room'), W_.feat('room', 'placed', 10, 'Put 10 things in My Room'), W_.feat('room', 'received', 3, 'Get 3 gifts'), W_.feat('room', 'cleans', 1, 'Tidy a family room'), W_.days(10)] },
  { id: 'helper', name: 'Helper things', icon: '🧹', slot: 'hand', game: 'room', steps: ['Gift box', 'Paint brush', 'Broom', 'Heart balloon'],
    ways: [W_.feat('room', 'gifts', 1, 'Send a gift'), W_.feat('room', 'placed', 10, 'Put 10 things in My Room'), W_.feat('room', 'cleans', 1, 'Tidy a family room'), W_.feat('room', 'received', 5, 'Get 5 gifts')] },
  { id: 'hardcore', name: 'Hardcore trail', icon: '💀', slot: 'trail', game: 'any', steps: ['Skull sparks', 'Fire skulls', 'Thunder skulls', 'Legend storm'], ways: [1, 3, 6, 10].map(W_.hardcore) },
  // ---- 3c (Aowu's feedback 2026-11-02): 20 more back things, pets, boards and trails (2 lines of 10 each) ----
  { id: 'gear', name: 'Back gear', icon: '🎒', slot: 'back', game: 'any', steps: ['School backpack', 'Hero shield', 'Kite', 'Turtle shell', 'Guitar on the back', 'Bow and quiver', 'Rocket jetpack', 'Teddy backpack', 'Treasure map', 'Golden jetpack'],
    ways: [W_.miles(8), W_.total(4), W_.days(4), W_.badges(6), W_.miles(40), W_.total(12), W_.miles(90), W_.badges(18), W_.extreme(3), W_.miles(200)] },
  { id: 'magicback', name: 'Magic backs', icon: '🌈', slot: 'back', game: 'any', steps: ['Rainbow arc', 'Star halo', 'Angel wing', 'Moon cape', 'Bubble bubble', 'Flower crown back', 'Crystal shards', 'Fire ring', 'Lightning bolts', 'Galaxy swirl'],
    ways: [W_.titles(1), W_.days(6), W_.miles(25), W_.titles(3), W_.badges(12), W_.miles(70), W_.days(12), W_.titles(5), W_.hardcore(1), W_.miles(260)] },
  { id: 'cuddlypets', name: 'Cuddly pets', icon: '🐰', slot: 'pet', game: 'any', steps: ['Bunny', 'Hamster', 'Chick', 'Koala', 'Panda cub', 'Puppy', 'Kitten', 'Hedgehog', 'Squirrel', 'Baby unicorn'],
    ways: [W_.miles(5), W_.days(3), W_.total(6), W_.miles(30), W_.badges(10), W_.days(9), W_.miles(80), W_.total(16), W_.badges(22), W_.miles(180)] },
  { id: 'wildpets', name: 'Wild pets', icon: '🦊', slot: 'pet', game: 'any', steps: ['Fox', 'Frog', 'Turtle', 'Parrot', 'Penguin', 'Octopus', 'Bee', 'Butterfly', 'Otter', 'Baby dragon'],
    ways: [W_.extreme(1), W_.miles(20), W_.titles(2), W_.miles(50), W_.extreme(2), W_.days(15), W_.miles(110), W_.titles(4), W_.extreme(5), W_.hardcore(2)] },
  { id: 'coolboards', name: 'Cool boards', icon: '🛴', slot: 'ride', game: 'any', steps: ['Scooter', 'Roller skates', 'Log raft', 'Leaf glider', 'Donut float', 'Pizza board', 'Fire board', 'Ice board', 'Lightning board', 'Golden board'],
    ways: [W_.miles(12), W_.total(5), W_.miles(35), W_.days(7), W_.miles(60), W_.badges(15), W_.miles(100), W_.total(20), W_.miles(150), W_.miles(240)] },
  { id: 'magicfloats', name: 'Magic floats', icon: '☁️', slot: 'ride', game: 'any', steps: ['Cloud', 'Bubble', 'Witch broom', 'Magic carpet', 'Mini UFO', 'Swan float', 'Rainbow road', 'Moon swing', 'Star sled', 'Comet'],
    ways: [W_.titles(1), W_.miles(45), W_.days(10), W_.titles(3), W_.miles(85), W_.extreme(2), W_.miles(130), W_.titles(6), W_.extreme(4), W_.hardcore(1)] },
  { id: 'sparkletrails', name: 'Sweet trails', icon: '🍬', slot: 'trail', game: 'any', steps: ['Candy', 'Music notes', 'Flowers', 'Snowflakes', 'Leaves', 'Clovers', 'Cookies', 'Balloons', 'Diamonds', 'Crowns'],
    ways: [W_.miles(10), W_.days(5), W_.total(8), W_.miles(55), W_.badges(14), W_.days(11), W_.miles(95), W_.total(18), W_.badges(26), W_.miles(220)] },
  { id: 'wildtrails', name: 'Wild trails', icon: '⚡', slot: 'trail', game: 'any', steps: ['Paw prints', 'Footsteps', 'Fire', 'Lightning', 'Ghosts', 'Bats', 'Planets', 'Fish', 'Dinosaurs', 'Fireworks'],
    ways: [W_.miles(15), W_.titles(2), W_.miles(65), W_.extreme(1), W_.days(13), W_.titles(4), W_.miles(120), W_.extreme(3), W_.miles(190), W_.hardcore(3)] },
  { id: 'trails', name: 'Trails', icon: '💫', slot: 'trail', game: 'any', steps: ['Sparkles', 'Bubbles', 'Hearts', 'Stars', 'Comet', 'Rainbow'],
    ways: [W_.time('maze', 40, 'a Maze level'), W_.score('stacking-sim', 1200, 'Stack It!'), W_.score('robot-adventure', 700, 'Code the Robot'), W_.score('checkers', 700, 'Checkers'), W_.score('chess', 700, 'Chess'), W_.score('pinball', 80000, 'Pinball')] },
  // 🪶 SlaBam shuttle feathers (sb2-2): own n steps = feathers 0..n-1, painted by BallSkins.feather (the cork = the ball skin). Picked per device: sp_feather:<Name>.
  { id: 'feather', name: 'Shuttle feathers', icon: '🪶', slot: 'feather', game: 'sla-brall', soon: 'Used in 🏸 SlaBam — your feather flies behind the cork (the cork is your ball skin)', steps: ['Goose white', 'Rainbow', 'Peacock', 'Phoenix', 'Ice crystal', 'Neon', 'Leaf', 'Candy stripe', 'Galaxy', 'Golden'],
    ways: [W_.feat('sla-brall', 'win_slabam', 1, 'Win a SlaBam match'), W_.feat('sla-brall', 'win_slabam', 3, 'Win 3 SlaBam matches'), W_.feat('sla-brall', 'smash', 15, 'Hit 15 SlaBrall smashes'), W_.feat('sla-brall', 'win_slabam', 6, 'Win 6 SlaBam matches'), W_.feat('sla-brall', 'perfect', 30, 'Hit 30 PERFECT shots in SlaBrall'), W_.feat('sla-brall', 'win_slabam', 10, 'Win 10 SlaBam matches'), W_.feat('sla-brall', 'rally', 25, 'Keep a 25-hit SlaBrall rally'), W_.feat('sla-brall', 'win_slabam', 15, 'Win 15 SlaBam matches'), W_.feat('sla-brall', 'cups', 2, 'Win 2 SlaBrall tournaments'), W_.feat('sla-brall', 'win_slabam', 25, 'Win 25 SlaBam matches')] },
  // 🕹️ sk-1 Joystick skins (looks only): ONE master list for every joystick + its buttons (UiKit JoySkins), in 3 lines of 8 (house rule ≤ 10 steps): 🍬 Sweet (common) · 🐸 Wild (rare + epic) · 👑 Legend (epic + legend).
  // Wear one in 🎒 Wardrobe (avatar eq.joy = {id: line, v}). 🎁 pickups (grantJoySkin — Brawl floor capsules etc., 1 per game per day) add a step to the first line that isn't full.
  { id: 'joyskin', name: 'Sweet joysticks', icon: '🕹️', slot: 'joy', game: 'any', soon: 'Your 🕹️ joystick + buttons in every game with a stick — wear it in 🎒 Wardrobe', steps: ['Bubblegum', 'Mint chip', 'Ocean', 'Lemon', 'Grape', 'Donut', 'Soccer', 'Paw'],
    ways: [W_.days(1), W_.total(2), W_.miles(10), W_.feat('sla-brall', 'matches', 3, 'Play 3 SlaBrall matches'), W_.days(3), W_.badges(3), W_.total(8), W_.miles(40)] },
  { id: 'joyskin2', name: 'Wild joysticks', icon: '🐸', slot: 'joy', game: 'any', soon: 'Your 🕹️ joystick + buttons in every game with a stick — wear it in 🎒 Wardrobe', steps: ['Frog', 'Watermelon', 'Cookie', 'Planet', 'Robot eye', 'Star', 'Flower', 'Lava'],
    ways: [W_.feat('sla-brall', 'wins', 5, 'Win 5 SlaBrall matches'), W_.days(7), W_.titles(1), W_.extreme(1), W_.badges(12), W_.miles(120), W_.feat('sla-brall', 'smash', 50, 'Hit 50 SlaBrall smashes'), W_.hardcore(1)] },
  { id: 'joyskin3', name: 'Legend joysticks', icon: '👑', slot: 'joy', game: 'any', soon: 'Your 🕹️ joystick + buttons in every game with a stick — wear it in 🎒 Wardrobe', steps: ['Ice', 'Gem', 'Rainbow', 'Galaxy', 'Dragon eye', 'Golden crown', 'Neon pulse', 'Phoenix'],
    ways: [W_.days(14), W_.miles(200), W_.badges(20), W_.titles(3), W_.extreme(3), W_.feat('sla-brall', 'cups', 1, 'Win a SlaBrall tournament'), W_.hardcore(3), W_.days(30)] },
  // 🎭 as-2 Signature acts (AvatarActing core-sig): pick ONE in 🎒 Wardrobe → avatar field `sig`; steps = SIG_ACTS_.line in the same order
  { id: 'sigact', name: 'Signature acts', icon: '🎭', slot: 'sigact', game: 'any', soon: 'Your 🎭 signature move — on the 👋 tiles, in the Family Room and on result cards. Pick it in 🎒 Wardrobe', steps: ['Superstar', 'Power up', 'Heart burst', 'Genius', 'Ninja', 'Rock star', 'Giant hero', 'Flower twirl', 'Moonwalk', 'Robot'],
    ways: [W_.days(2), W_.total(3), W_.badges(2), W_.miles(15), W_.titles(1), W_.days(5), W_.total(12), W_.miles(40), W_.hardcore(1), W_.days(10)] },
  // 🏏 bs-1 Batsticks (Batstickskin shapes 11–18 after the 10 rackets): design them in 🏏 My Batstick (shape · sticker · colours · pattern) — used as your SlaBrall racket, your Brawl melee pickup and in your hand.
  { id: 'batstick', name: 'Batsticks', icon: '🏏', slot: 'hand', game: 'any', soon: 'Your 🏏 Batstick in every game you swing in — design it in 🎒 Wardrobe or SlaBrall', steps: ['Baseball bat', 'Cricket bat', 'Foam bat', 'Lollipop bat', 'Candy cane', 'Glow stick', 'Bamboo stick', 'Dino bone club'],
    ways: [W_.feat('sla-brall', 'matches', 2, 'Play 2 SlaBrall matches'), W_.days(2), W_.feat('sla-brall', 'smash', 15, 'Hit 15 SlaBrall smashes'), W_.total(5), W_.feat('sla-brall', 'wins', 3, 'Win 3 SlaBrall matches'), W_.badges(6), W_.miles(80), W_.feat('sla-brall', 'perfect', 40, 'Hit 40 PERFECT shots in SlaBrall')] },
  // ☄️ SlaBrall ball trails (round 2): own n steps = trails 0..n-1, painted by BallSkins.trail. Picked per device: sp_balltrail:<Name>.
  { id: 'balltrail', name: 'Ball trails', icon: '☄️', slot: 'balltrail', game: 'sla-brall', soon: 'Used in 🏓 SlaBrall — your trail follows the ball after you hit it', steps: ['Sparkles', 'Bubbles', 'Hearts', 'Stars', 'Fire', 'Frost', 'Rainbow', 'Leaves', 'Lightning', 'Galaxy'],
    ways: [W_.feat('sla-brall', 'matches', 1, 'Play a SlaBrall match'), W_.feat('sla-brall', 'wins', 3, 'Win 3 SlaBrall matches'), W_.feat('sla-brall', 'cupMatches', 1, 'Play a SlaBrall tournament match'), W_.feat('sla-brall', 'perfect', 20, 'Hit 20 PERFECT shots in SlaBrall'), W_.feat('sla-brall', 'smash', 25, 'Hit 25 SlaBrall smashes'), W_.feat('sla-brall', 'aces', 10, 'Serve 10 aces in SlaBrall'), W_.feat('sla-brall', 'cups', 1, 'Win a SlaBrall tournament'), W_.feat('sla-brall', 'powers', 20, 'Use 20 SlaBrall powers'), W_.feat('sla-brall', 'rally', 30, 'Keep a 30-hit SlaBrall rally'), W_.feat('sla-brall', 'cups', 3, 'Win 3 SlaBrall tournaments')] },
  // 💣 Soul Bopper bomb skins: steps 1–4 = the evolution (Plain is free; each world evolves by its own feats, see bopperInfo_), 5–10 = fun extras (+ golden poo). Picked per device: sp_soulbopper_skin:<Name>. Painted by BombSkins.
  { id: 'bombskin', name: 'Bomb skins', icon: '💣', slot: 'bombskin', game: 'soul-bopper', soon: 'Used in 👻💣 Soul Bopper — pick your bomb in the setup', steps: ['Pattern bomb', 'Glow bomb', 'Armored bomb', 'Legendary bomb', 'Poo bomb (golden at 100 catches)', 'Watermelon bomb', 'Cake bomb', 'Balloon bomb', 'Teddy bomb', 'Mini volcano'],
    ways: [W_.feat('soul-bopper', 'games', 5, 'Play 5 Soul Bopper games'), W_.feat('soul-bopper', 'catches', 20, 'Catch 20 players in Soul Bopper'), W_.feat('soul-bopper', 'bestWin', 4, 'Win a Soul Bopper battle on Hard'), W_.feat('soul-bopper', 'bestWin', 5, 'Win a Soul Bopper battle on Extreme'),
      W_.feat('soul-bopper', 'pooGames', 3, 'Play 3 💩 Classic Avatar games'), W_.feat('soul-bopper', 'blocks', 300, 'Break 300 blocks in Soul Bopper'), W_.feat('soul-bopper', 'wins', 3, 'Win 3 Soul Bopper games'), W_.feat('soul-bopper', 'chains', 20, 'Set off 20 chain pops'), W_.feat('soul-bopper', 'comebacks', 5, 'Come back 5 times in Soul Bopper'), W_.feat('soul-bopper', 'triple', 1, 'Catch 3 with one pop')] },
  // 🔴 Alignext discs (held in the hand): painted by AvatarKit drawHeldItem('linediscs')
  { id: 'linediscs', name: 'Line discs', icon: '🔴', slot: 'hand', game: 'alignext', steps: ['Red disc', 'Gold disc', 'Disc tower', 'Hatching egg', 'Ringed planet disc', 'Rainbow disc'],
    ways: [W_.lvl('alignext', 1, 'Alignext Drop'), W_.lvl('omnifile', 1, 'Alignext Omnifile'), W_.feat('alignext', 'lines', 10, 'Make 10 lines of 3 in Alignext Drop'), W_.lvl('alignext', 3, 'Alignext Drop'), W_.lvl('omnifile', 3, 'Alignext Omnifile'), W_.lvl('alignext', 5, 'Alignext Drop')] },
  { id: 'racket', name: 'Rackets', icon: '🏓', slot: 'hand', game: 'sla-brall', steps: ['Wood paddle', 'Table-tennis bat', 'Tennis racket', 'Hockey stick', 'Frying pan', 'Guitar', 'Magic wand racket', 'Laser racket', 'Baguette', 'Golden racket'],
    ways: [W_.feat('sla-brall', 'matches', 1, 'Play a SlaBrall match'), W_.feat('sla-brall', 'wins', 1, 'Win a SlaBrall match'), W_.lvl('sla-brall', 1, 'SlaBrall'), W_.lvl('sla-brall', 2, 'SlaBrall'), W_.feat('sla-brall', 'rally', 20, 'Keep a 20-hit SlaBrall rally'), W_.lvl('sla-brall', 3, 'SlaBrall'), W_.feat('sla-brall', 'smash', 50, 'Hit 50 SlaBrall smashes'), W_.lvl('sla-brall', 4, 'SlaBrall'), { how: 'Win a match in all 5 SlaBrall sports', r: x => ['slashot', 'slapoof', 'slaball', 'slapong', 'slawall'].every(k => featVal_(x.f, 'sla-brall', 'win_' + k) >= 1) }, W_.lvl('sla-brall', 5, 'SlaBrall')] },
  { id: 'brawlgear', name: 'Brawl gear', icon: '🥊', slot: 'hand', game: 'brawl-buddies', steps: ['Red foam gloves', 'Blue foam gloves', 'Sweatband gloves', 'Star gloves', 'Hero headband', 'Flame gloves', 'Lightning gloves', 'Rainbow gloves', 'Diamond gloves', 'Golden champion gloves'],
    ways: [W_.feat('brawl-buddies', 'matches', 1, 'Play a Brawl Buddies fight'), W_.feat('brawl-buddies', 'wins', 1, 'Win a brawl'), W_.lvl('brawl-buddies', 1, 'Brawl Buddies'), W_.lvl('brawl-buddies', 2, 'Brawl Buddies'), W_.feat('brawl-buddies', 'combo', 10, 'Land a 10-hit combo'), W_.feat('brawl-buddies', 'grabs', 10, 'Land 10 grapples'), W_.lvl('brawl-buddies', 3, 'Brawl Buddies'), W_.feat('brawl-buddies', 'juggle', 5, 'Juggle a buddy 5 bounces in the air'), W_.lvl('brawl-buddies', 4, 'Brawl Buddies'), W_.lvl('brawl-buddies', 5, 'Brawl Buddies')] },
];

/* ============ 📏 RIDE_ONS (from Code.gs) ============ */
const RIDE_ONS = [
  { id: 'unicorn', name: 'Unicorn', icon: '🦄', miles: 5 },
  { id: 'corgi', name: 'Corgi', icon: '🐕', miles: 10 },
  { id: 'duck', name: 'Duck', icon: '🦆', miles: 16 },
  { id: 'chicken', name: 'Chicken', icon: '🐔', miles: 24, special: { how: 'or pass Dodgy Hopper Junior', r: x => (x.cleared.hopper || 0) >= 2 } },
  { id: 'donkey', name: 'Donkey', icon: '🫏', miles: 32 },
  { id: 'cow', name: 'Cow', icon: '🐄', miles: 42 },
  { id: 'penguin', name: 'Penguin', icon: '🐧', miles: 52 },
  { id: 'trex', name: 'T-rex', icon: '🦖', miles: 64, special: { how: 'or pass Maze Intermediate (Jungle maze)', r: x => (x.cleared.maze || 0) >= 3 } },
  { id: 'camel', name: 'Camel', icon: '🐫', miles: 76 },
  { id: 'horse', name: 'Horse', icon: '🐎', miles: 90 },
  { id: 'flamingo', name: 'Flamingo', icon: '🦩', miles: 105 },
  { id: 'shark', name: 'Shark', icon: '🦈', miles: 120, special: { how: 'or pass Turbo Trail Intermediate (speedboat)', r: x => (x.cleared.turbo || 0) >= 3 } },
  { id: 'panda', name: 'Panda', icon: '🐼', miles: 138 },
  { id: 'alligator', name: 'Alligator', icon: '🐊', miles: 156 },
  { id: 'buffalo', name: 'Buffalo', icon: '🐃', miles: 176 },
  { id: 'lion', name: 'Lion', icon: '🦁', miles: 198 },
  { id: 'tiger', name: 'Tiger', icon: '🐅', miles: 222 },
  { id: 'moose', name: 'Moose', icon: '🫎', miles: 248 },
  { id: 'elephant', name: 'Elephant', icon: '🐘', miles: 276 },
  { id: 'dragon', name: 'Dragon', icon: '🐉', miles: 310, special: { how: 'or visit the Dragon\'s Den in Pinball (dragon sky)', r: x => featVal_(x.f, 'pinball', 'scene_castle') >= 1 } },
  // 🌟 Mystical Beasts (plan 11q, 2026-11-06): need BOTH the miles AND their beast quest. about = kid-friendly story shown in the Collection.
  { id: 'pegasus', name: 'Pegasus', icon: '🪽', miles: 350, beast: true, quest: { how: 'pass Hard in 3 different games', r: x => (x.hards || 0) >= 3 },
    about: 'A white horse with big feathered wings from old Greek stories. It gallops on the clouds and flies faster than the wind.' },
  { id: 'griffin', name: 'Griffin', icon: '🦅', miles: 400, beast: true, quest: { how: 'pass Maze Hard', r: x => (x.cleared['maze'] || 0) >= 4 },
    about: 'Half eagle, half lion! An eagle\'s head and wings with a strong lion\'s body. In old stories griffins guard gold and treasure.' },
  { id: 'sphinx', name: 'Sphinx', icon: '🗿', miles: 460, beast: true, quest: { how: 'pass Digitinct Hard', r: x => (x.cleared['number-grid'] || 0) >= 4 },
    about: 'A wise lion from old Egypt wearing a striped royal headdress. It loves riddles — answer right and it lets you pass!' },
  { id: 'ninetails', name: 'Nine-tailed Fox', icon: '🦊', miles: 520, beast: true, quest: { how: 'pass Memories Match Extreme', r: x => (x.cleared['memory'] || 0) >= 5 },
    about: 'A magic fox from Chinese, Japanese and Korean stories. It grows a new tail every hundred years, so nine tails means very old and very wise.' },
  { id: 'qilin', name: 'Qilin', icon: '🦌', miles: 590, beast: true, quest: { how: 'find 7 daily treasures', r: x => (x.dailies || 0) >= 7 },
    about: 'A gentle Chinese lucky beast with a deer\'s body, dragon scales and one golden horn. It walks so softly the grass doesn\'t bend, and it brings good luck.' },
  { id: 'thunderbird', name: 'Thunderbird', icon: '⚡', miles: 660, beast: true, quest: { how: 'pass Block Drop Extreme', r: x => (x.cleared['block-drop'] || 0) >= 5 },
    about: 'A giant bird from Native American stories. When it flaps its wings you hear thunder, and lightning flashes when it blinks.' },
  { id: 'naga', name: 'Naga', icon: '🐍', miles: 740, beast: true, quest: { how: 'pass Sweet Swap Hard', r: x => (x.cleared['sweet-swap'] || 0) >= 4 },
    about: 'A great water serpent from Thai stories with a fan of heads like a crown. Nagas guard rivers and temples and bring the rain.' },
  { id: 'erawan', name: 'Erawan', icon: '🐘', miles: 820, beast: true, quest: { how: 'pass Lettercraft Hard', r: x => (x.cleared['word-board'] || 0) >= 4 },
    about: 'The white elephant of Thai stories, drawn with three heads. It carries the sky god Indra and can make rain clouds.' },
  { id: 'manticore', name: 'Manticore', icon: '🦂', miles: 900, beast: true, quest: { how: 'pass Checkers Extreme', r: x => (x.cleared['checkers'] || 0) >= 5 },
    about: 'A lion with a spiky scorpion tail from old Persian stories. It looks fierce, but ours is a big friendly cat.' },
  { id: 'cerberus', name: 'Cerberus', icon: '🐕', miles: 990, beast: true, quest: { how: 'pass Chess Hard', r: x => (x.cleared['chess'] || 0) >= 4 },
    about: 'A giant three-headed dog from Greek stories that guards a secret gate. Three heads means three times the barking — and three times the cuddles!' },
  { id: 'phoenix', name: 'Phoenix', icon: '🔥', miles: 1080, beast: true, quest: { how: 'beat any 💀 Hardcore level', r: x => (x.hardcores || 0) >= 1 },
    about: 'A fire bird that glows like the sun. When it gets old it turns to flames and is born again from the ashes, shiny and new.' },
  { id: 'hydra', name: 'Hydra', icon: '🐲', miles: 1180, beast: true, quest: { how: 'beat 💀 Hardcore in 3 games', r: x => (x.hardcores || 0) >= 3 },
    about: 'A many-headed water serpent from Greek stories. If one head is cut off, two more grow back!' },
  { id: 'roc', name: 'Roc', icon: '🦅', miles: 1280, beast: true, quest: { how: 'pass Turbo Trail Extreme', r: x => (x.cleared['turbo'] || 0) >= 5 },
    about: 'A bird so huge it can lift an elephant! In the Arabian Nights stories sailors thought its egg was a big white dome.' },
  { id: 'kraken', name: 'Kraken', icon: '🐙', miles: 1390, beast: true, quest: { how: 'pass Pinball Extreme', r: x => (x.cleared['pinball'] || 0) >= 5 },
    about: 'A giant sea monster from Norway\'s sailor stories, as big as an island. Its long arms can hug a whole ship.' },
  { id: 'kaiju', name: 'Titan Kaiju', icon: '🦖', miles: 1500, beast: true, quest: { how: 'make a 2048 tile in Double Up', r: x => featVal_(x.f, 'double-up', 'bestTile') >= 2048 },
    about: 'Our own giant monster lizard as tall as a city. Kaiju means \"strange beast\" in Japanese. It stomps, roars and its back spikes glow blue.' },
  { id: 'leviathan', name: 'Leviathan', icon: '🐋', miles: 1620, beast: true, quest: { how: 'beat 💀 Hardcore in 5 games', r: x => (x.hardcores || 0) >= 5 },
    about: 'A giant sea serpent from very old stories — the biggest creature in the ocean. When it swims, the whole sea swirls.' },
  { id: 'whitetiger', name: 'White Tiger', icon: '🐯', miles: 1750, beast: true, quest: { how: 'beat 💀 Hardcore in 6 games', r: x => (x.hardcores || 0) >= 6 },
    about: 'One of the Four Guardians in the Chinese stars (Bai Hu). It guards the West and autumn and stands for being brave.' },
  { id: 'vermilion', name: 'Vermilion Bird', icon: '🐦', miles: 1880, beast: true, quest: { how: 'beat 💀 Hardcore in 7 games', r: x => (x.hardcores || 0) >= 7 },
    about: 'Zhu Que, the red fire bird of the Four Guardians. It guards the South and summer — its feathers glow but never burn you.' },
  { id: 'tortoise', name: 'Black Tortoise', icon: '🐢', miles: 2020, beast: true, quest: { how: 'beat 💀 Hardcore in 8 games', r: x => (x.hardcores || 0) >= 8 },
    about: 'Xuan Wu, a tortoise with a snake friend wrapped around it. It guards the North and winter and stands for long life and patience.' },
  { id: 'azure', name: 'Azure Dragon', icon: '🐉', miles: 2200, beast: true, quest: { how: 'own the other 3 Guardians + beat 💀 Hardcore in 10 games', r: x => (x.hardcores || 0) >= 10 },
    about: 'Qing Long, the blue-green dragon who leads the Four Guardians. It guards the East and spring and brings the rain so plants can grow.' },
];

/* ============ 📏 ITEM_LINES.push({ id: 'rideon' }) (from Code.gs) ============ */
ITEM_LINES.push({ id: 'rideon', name: 'Ride-ons', icon: '🐾', slot: 'ride', game: 'any', rides: true, steps: RIDE_ONS.map(r => r.name),
  ways: RIDE_ONS.map(r => r.beast ? { how: r.icon + ' ' + r.name + ': ' + r.miles + ' Adventure miles + ' + r.quest.how, r: x => x.miles >= r.miles && !!r.quest.r(x) }
    : ({ how: r.icon + ' ' + r.name + ': ' + r.miles + ' Adventure miles' + (r.special ? ' — ' + r.special.how : ''), r: x => x.miles >= r.miles || (!!r.special && !!r.special.r(x)) })) });

/* ============ 📏 DAILY_GOALS (from Code.gs) ============ */
const DAILY_GOALS = [
  { id: 'gearide', icon: '⚙️', how: 'Finish an arena match in Gearide today', r: d => d.rows.some(r => r.game === 'gearide') },   // ff-d9
  { id: 'tdstory', icon: '🏰', how: 'Win a TD-Stories chapter today (any level)', r: d => d.rows.some(r => (r.game === 'td-draprincess' || r.game === 'td-farmer' || r.game === 'td-coral' || r.game === 'td-night') && r.stars > 0) },   // fd-1b: either book
  { id: 'gssolve', icon: '🔢', how: 'Solve 8 GeoScout puzzles today', r: d => (d.room.gsSolved || 0) >= 8 },
  { id: 'gsstory', icon: '📖', how: 'Play a GeoScout Journey chapter or win a Tower battle today', r: d => (d.room.gsStory || 0) >= 1 },
  { id: 'grwords', icon: '🔤', how: 'Read or build 6 words in GeoRead today', r: d => (d.room.grWords || 0) >= 6 },
  { id: 'grstory', icon: '📖', how: 'Read a GeoRead story or an Alphabet Road chapter today', r: d => (d.room.grStory || 0) >= 1 },
  { id: 'wdcards', icon: '🃏', how: 'Win 5 WisDeck cards today', r: d => (d.room.wdCards || 0) >= 5 },
  { id: 'wddaily', icon: '📅', how: 'Play today\'s WisDeck daily deck', r: d => !!d.room.wdDaily },
  { id: 'ebrrow', icon: '👀', how: '3 perfect rounds in a row in Eyes Brain Riot today', r: d => (d.room.ebrRow || 0) >= 3 },
  { id: 'ebrlen', icon: '🏔️', how: 'Remember 10 digits in an Eyes Brain Riot 🏔️ Challenge today', r: d => (d.room.ebrLen || 0) >= 10 },
  { id: 'ppcatch', icon: '🪤', how: 'Catch 3 creatures in Polyplot today', r: d => (d.room.ppCatch || 0) >= 3 },
  { id: 'ppchain', icon: '🔗', how: 'Close 5 shapes in one turn in Polyplot today', r: d => (d.room.ppChain || 0) >= 5 },
  { id: 'sbblocks', icon: '💣', how: 'Break 100 blocks in Soul Bopper today', r: d => (d.room.sbBlocks || 0) >= 100 },
  { id: 'sbmulti', icon: '🎯', how: 'Catch 2 with one pop in Soul Bopper today', r: d => (d.room.sbMulti || 0) >= 1 },
  { id: 'sbhits', icon: '🏏', how: 'Hit 5 bombs with 🤾🏏 in Soul Bopper today', r: d => (d.room.sbHits || 0) >= 5 },
  { id: 'anylevel', icon: '🎮', how: 'Finish any level today', r: d => d.rows.length > 0 },
  { id: 'hard', icon: '⚡', how: 'Play a Hard or Extreme level today', r: d => d.rows.some(r => MINI_IDS_.indexOf(r.game) === -1 && r.level >= 3) },
  { id: 'maze', icon: '🧭', how: 'Finish a Maze today', r: d => d.rows.some(r => r.game === 'maze') },
  { id: 'pinball', icon: '🎯', how: 'Score 30,000 in one Pinball game today', r: d => d.rows.some(r => r.game === 'pinball' && r.score >= 30000) },
  { id: 'hopper', icon: '🐸', how: 'Score 800 in one Dodgy Hopper game today', r: d => d.rows.some(r => r.game === 'hopper' && r.score >= 800) },
  { id: 'turbo', icon: '🏎️', how: 'Finish a Turbo Trail race today', r: d => d.rows.some(r => r.game === 'turbo' && r.stars > 0) },
  { id: 'math', icon: '🧮', how: 'Pass a Math Quest level today', r: d => d.rows.some(r => r.game === 'math-quest' && r.stars > 0) },
  { id: 'memory', icon: '🃏', how: 'Finish a Memories Match board today', r: d => d.rows.some(r => r.game === 'memory' && r.stars > 0) },
  { id: 'build', icon: '🔨', how: 'Build something in the Furniture Workshop today', r: d => (d.room.built || 0) >= 1 },
  { id: 'board', icon: '♟️', how: 'Beat the bot in Checkers or Chess today', r: d => d.rows.some(r => r.game === 'checkers' || r.game === 'chess') },
  { id: 'brawl', icon: '🥊', how: 'Win 2 brawls in Brawl Buddies today', r: d => d.rows.filter(r => r.game === 'brawl-buddies' && r.stars > 0).length >= 2 },
  { id: 'sci', icon: '🔬', how: 'Run a science test in Sciencetory today', r: d => d.rows.some(r => r.game === 'sciencetory') },
  { id: 'poke', icon: '🔍', how: 'Solve a Pokadif case today', r: d => d.rows.some(r => r.game === 'pokadif' && r.stars > 0) },
  { id: 'pyra', icon: '🔥', how: 'Win a PyraDive volleyball match today', r: d => d.rows.some(r => (r.game === 'pyraspike' || r.game === 'pyradive3d') && r.stars > 0) },
  { id: 'brawenture', icon: '🗺️', how: 'Finish a Brawenture tale today (any difficulty)', r: d => d.rows.some(r => r.game === 'brawenture' && r.stars > 0) },
  { id: 'three', icon: '🌈', how: 'Play 3 different games today', r: d => Object.keys(d.rows.reduce((m, r) => { m[r.game] = 1; return m; }, {})).length >= 3 },
  { id: 'stack', icon: '🏗️', how: 'Finish a Stack It! level today', r: d => d.rows.some(r => r.game === 'stacking-sim') },
  { id: 'robot', icon: '🤖', how: 'Finish a Code the Robot level today', r: d => d.rows.some(r => r.game === 'robot-adventure') },
  { id: 'mini', icon: '🎨', how: 'Clear a mini game stage today', r: d => d.rows.some(r => MINI_IDS_.indexOf(r.game) !== -1) },
  { id: 'stars', icon: '⭐', how: 'Get 3 stars on any level today', r: d => d.rows.some(r => r.stars >= 3) },
  { id: 'jumps', icon: '🦘', how: 'Jump 20 times in the Family Room today', r: d => (d.room.jumps || 0) >= 20 },
  { id: 'moves', icon: '💃', how: 'Do 10 moves in the Family Room today', r: d => (d.room.gestures || 0) >= 10 },
  { id: 'slabrall', icon: '🏓', how: 'Win a SlaBrall match on Junior or harder today', r: d => d.rows.some(r => r.game === 'sla-brall' && r.level >= 1 && r.stars > 0) },
  { id: 'blasoff', icon: '⚽', how: 'Win a BlasOff match today', r: d => d.rows.some(r => r.game === 'blasoff' && r.stars > 0) },   // ⚽ bo-1
  { id: 'snakefood', icon: '🐍', how: 'Eat 50 food in Snakize today', r: d => (d.room.snakeFood || 0) >= 50 },
  { id: 'snakeland', icon: '🏰', how: 'Claim 40 % land in one Snakastle game today', r: d => (d.room.snakeLand || 0) >= 40 },
  { id: 'snakepop', icon: '💥', how: 'Pop 2 snakes in Snakigate today', r: d => (d.room.snakePop || 0) >= 2 },
  { id: 'alignext', icon: '🔴', how: 'Win an Alignext game (Drop or Omnifile) today', r: d => d.rows.some(r => (r.game === 'alignext' || r.game === 'omnifile') && r.stars > 0) },
  { id: 'poseparty', icon: '📷', how: 'Pass a Pose Party level today', r: d => d.rows.some(r => r.game === 'pose-party' && r.stars > 0) },
  { id: 'avarealm', icon: '🏰', how: 'Win an AvataRealm battle today', r: d => d.rows.some(r => r.game === 'avatarealm' && r.stars > 0) },   // 🏰⚔️ ar-r1c-b
  { id: 'iwdaily', icon: '🌟', how: 'Make today\'s 🌟 Daily ImaWord word', r: d => !!d.room.iwDaily },   // 🖼️ iw-r3
  { id: 'ppdaily', icon: '🧩', how: 'Solve today\'s 🌟 Daily Paint Puzzle in Paintpult', r: d => d.rows.some(r => r.game === 'paintpult' && String(r.theme || '').indexOf('🌟 Daily') === 0 && r.stars > 0) },   // 🏝️ pp-r1
  { id: 'ssdaily', icon: '🌀', how: 'Solve today\'s 🌟 Daily Spell in SpellSpin', r: d => d.rows.some(r => r.game === 'spellspin' && String(r.theme || '').indexOf('🌟 Daily') === 0 && r.stars > 0) },   // 🌀 ss-r4 (👥 rows: stars 1 when the grid is full)
  { id: 'cwdaily', icon: '🌟', how: 'Crack today\'s 🌟 Daily Vault in Crackaword', r: d => d.rows.some(r => r.game === 'crackaword' && String(r.theme || '').indexOf('🌟 Daily Vault') === 0 && r.stars > 0) },   // 🔐 cw-r3c
  { id: 'ccdaily', icon: '🌡️', how: 'Find today\'s 🌟 Daily Secret in Closecret', r: d => d.rows.some(r => r.game === 'closecret' && String(r.theme || '').indexOf('🌟 Daily Secret') === 0 && r.stars > 0) },   // 🌡️ cc-r5
  { id: 'flthrow', icon: '🌉', how: 'Throw today\'s 🌟 Daily throw in Flingdom', r: d => !!d.room.flThrow },   // 🎯 fl-d1
  { id: 'flend', icon: '🎯', how: 'Shoot today\'s 3 arrows (🌟 Daily end) in Flingdom', r: d => !!d.room.flEnd },   // 🎯 fl-d1
];

// (s1+ar-r1c+ar-r1c-b+pk-7b+ar-r2-6b+24ink-x3+gp-r0+cc-r0+ss-r0+iw-r1+cw-r0+iw-r3+paintpult-r0+ss-r2+pp-r1+gp-r3+pp-r3a+pb-r0+cw-r3c+iw-r9b+ss-r3d+ss-r4+cc-r5+cc-r6+db-r0a+gp-r10+pp-r3b+iw-r12+fl-c2+iw-r13+nog-r1+cp-1a+tg-r0+fl-c4a+fl-c4b+sort-b1+ty-r0+gd-r0+nog-r3d+nog-r4a+gd-r5a+cs-r0+gk-r0+c3-mz2+c3-pb2+gr-33+ge-r0+nb-r1+ge-r1+pul-r0+st-r0+c3-bd2+gd-r9e+nog-r6b+nog-h3+fl-d1+ss-r5+ge-race1+iw-sp1+cc-sw1+nur-r1+ff-d9) END OF GameData.gs

;
/* ===== PosePartyCode.gs ===== */
// PosePartyCode.gs — 📷 Pose Party server (plan 11j S2). Separate file so it doesn't clash with other chats in Code.gs.
// Named PosePartyCode (not PoseParty): Apps Script won't keep a script file and the PoseParty HTML file under the same name.
// Why: the Apps Script frame blocks the camera, so the game runs on the GitHub "camera door"
// (https://aowu-hub.github.io/pose-party/). The door gets the game page and talks to the app through
// /exec with a one-time pass:
//   GET  /exec?api=posegame&pass=…   → {ok, html}   (PoseParty.html, evaluated with includes)
//   POST /exec  body {pass, fn, args} → {ok, result} (only the functions in POSE_CALLS_)
// Code.gs needs 2 small hooks (added by the pose chat): doGet starts with
//   if (e && e.parameter && e.parameter.api) return poseApi_(e);
// and the doGet map has  poseparty: 'PoseLaunch'.  doPost lives here (Code.gs has none).
// Uses from Code.gs: ss_, getSettings, saveSetting, activePlayers_, listProfilesFull, jsonSetting_,
// getLevelGameData, saveLevelResult, saveFeats, getGameLeaders, sendFeedback, getMyFeedback, verifyAdminPin.

var POSE_DOOR_DEFAULT_ = 'https://aowu-hub.github.io/pose-party/';
var POSE_PASS_HOURS_ = 6;

function poseDoorUrl_() {
  var u = String(getSettings_()['PoseDoorUrl'] || '').trim();
  return u || POSE_DOOR_DEFAULT_;
}

// Called by PoseLaunch.html (google.script.run) — makes a one-time pass and the door link.
// players = one name or a list of up to 4 (👥 party: they take turns on one camera). The first one "holds" the pass.
function startPoseSession(players, sessionStart, durationMin, mode) {   // ✨ modes-3: mode = ?mode=<id> from the Gameroom / Dashboard (opens that Pose Party mode)
  var want = Array.isArray(players) ? players : [players], active = activePlayers_(listProfilesFull()), ps = [];
  want.forEach(function (n) { n = String(n || ''); if (n && ps.indexOf(n) < 0 && ps.length < 4 && active.some(function (p) { return p.Name === n; })) ps.push(n); });
  if (!ps.length) throw new Error('Pick a player first.');
  var name = ps[0];
  var pass = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
  CacheService.getScriptCache().put('pose:' + pass, JSON.stringify({ p: name, ps: ps, at: Date.now(), m: /^[a-z]{2,16}$/.test(String(mode || '')) ? String(mode) : '' }), POSE_PASS_HOURS_ * 3600);
  var app = ScriptApp.getService().getUrl();
  var url = poseDoorUrl_() + '?app=' + encodeURIComponent(app) + '&pass=' + pass + '&player=' + encodeURIComponent(name) +
    (sessionStart ? '&ss=' + encodeURIComponent(sessionStart) + '&dm=' + encodeURIComponent(durationMin || '') : '');
  return { url: url, pass: pass, party: ps };
}
// A save for a party member goes to that member; any other name falls back to the pass holder.
function posePartyName_(s, name) {
  var ps = s.ps || [s.p];
  return ps.indexOf(String(name || '')) >= 0 ? String(name) : s.p;
}

function poseSession_(pass) {
  if (!pass || !/^[0-9a-f]{20,80}$/i.test(String(pass))) return null;
  var raw = CacheService.getScriptCache().get('pose:' + pass);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch (e) { return null; }
}

function poseJson_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// doGet hook: /exec?api=…
function poseApi_(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.api === 'posegame') {
      var s = poseSession_(p.pass);
      if (!s) return poseJson_({ ok: false, error: 'expired', message: 'This Pose Party link has run out — open Pose Party from the Gameroom again.' });
      var t = HtmlService.createTemplateFromFile('PoseParty');
      t.webAppUrl = ScriptApp.getService().getUrl();
      t.player = s.p;
      t.sessionStart = p.ss || '';
      t.durationMin = p.dm || '';
      t.game = '';
      t.mode = s.m || '';   // ✨ modes-3
      t.page = 'poseparty';
      return poseJson_({ ok: true, html: t.evaluate().getContent(), player: s.p });
    }
    if (p.api === 'poseping') return poseJson_({ ok: true, at: new Date().toISOString() });
    return poseJson_({ ok: false, error: 'unknown api' });
  } catch (err) {
    return poseJson_({ ok: false, error: String(err && err.message || err) });
  }
}

// POST from the door's google.script.run shim. Body (text/plain) = JSON {pass, fn, args}.
function doPost(e) {
  var body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return poseJson_({ ok: false, error: 'bad request' }); }
  if (body && body.api === 'offline' && typeof offlineApi_ === 'function') return offlineApi_(body);   // 📲 off-2: offline app door (OfflineSync.gs)
  var s = poseSession_(body.pass);
  if (!s) return poseJson_({ ok: false, error: 'expired', message: 'This Pose Party link has run out — open Pose Party from the Gameroom again.' });
  try {
    return poseJson_({ ok: true, result: poseCall_(s, String(body.fn || ''), body.args || []) });
  } catch (err) {
    return poseJson_({ ok: false, error: String(err && err.message || err) });
  }
}

// The ONLY functions the door may call. Saves use the pass's player, or a 👥 party member named in the pass (never any other name).
var POSE_CALLS_ = {
  getLevelGameData: function (s, a) {
    var d = getLevelGameData('pose-party', s.p); d.poses = poseCollection_(s.p); d.party = s.ps || [s.p]; d.partyPoses = {};
    d.booth = String(getSettings_()['Booth_' + s.p] || '') || null;   // 📸 favourite Photo Booth design
    d.myPoses = String(getSettings_()['MyPoses_' + s.p] || '') || '[]';   // 🛠️ Pose Builder poses
    d.party.forEach(function (n) { d.partyPoses[n] = poseCollection_(n); });
    poseStripSecrets_(d.settings); return d;
  },
  saveLevelResult: function (s, a) { return saveLevelResult('pose-party', s.p, Number(a[2]), poseCleanExtra_(a[3])); },   // solo only
  saveFeats: function (s, a) { return saveFeats(posePartyName_(s, a[0]), 'pose-party', poseCleanStats_(a[2])); },
  getGameLeaders: function (s, a) { return getGameLeaders('pose-party'); },
  savePoseCollection: function (s, a) { return savePoseCollection(posePartyName_(s, a[0]), a[1]); },
  saveBoothDesign: function (s, a) { return saveBoothDesign(s.p, a[1]); },   // only the pass holder's own design
  saveMyPoses: function (s, a) { return saveMyPoses_(s.p, a[1]); },   // 🛠️ only the pass holder's own poses
  savePoseWall: function (s, a) { return savePoseWall_(s, String(a[0] || ''), a[1]); },        // 🖼️ grown-up PIN checked inside
  getPoseWall: function (s, a) { return getPoseWall_(a[0], a[1]); },
  hidePoseWallPhoto: function (s, a) { return hidePoseWallPhoto_(String(a[0] || ''), String(a[1] || '')); },
  sendFeedback: function (s, a) { var fb = a[0] || {}; fb.player = s.p; return sendFeedback(fb); },
  getMyFeedback: function (s, a) { return getMyFeedback(s.p); },
  verifyAdminPin: function (s, a) { return verifyAdminPin(String(a[0] || '')); },   // screen-time lock unlock (UiKit)
  getModesFor: function (s, a) { return getModesFor(posePartyName_(s, a[0]), 'pose-party'); },   // ✨ modes-3: Also try banner
  markModeTried: function (s, a) { return markModeTried(posePartyName_(s, a[0]), 'pose-party', String(a[2] || '')); },   // ✨ modes-3: Pose Party modes only
};
function poseCall_(s, fn, args) {
  if (!Object.prototype.hasOwnProperty.call(POSE_CALLS_, fn)) throw new Error('Not allowed from the camera page: ' + fn);
  return POSE_CALLS_[fn](s, Array.isArray(args) ? args : []);
}
function poseStripSecrets_(st) { // the camera page never needs PINs or grown-up settings
  if (!st) return;
  Object.keys(st).forEach(function (k) { if (/pin|password|secret|admin/i.test(k)) delete st[k]; });
}
function poseCleanStats_(st) {
  var out = {}, src = st || {};
  ['poses', 'perfect', 'bestPct', 'speedBest', 'copyBest', 'danceBest', 'groupBest', 'booths', 'statueBest', 'freezeBest', 'freezeSecs', 'mirrorBest', 'lettersMade', 'posesBuilt'].forEach(function (k) { var v = Number(src[k]); if (isFinite(v) && v >= 0) out[k] = Math.min(Math.round(v), k === 'danceBest' ? 1000000 : 10000); });
  return out;
}
function poseCleanExtra_(x) {
  var e = x || {};
  return { timeSec: Math.max(0, Math.min(36000, Number(e.timeSec) || 0)), stars: Math.max(0, Math.min(3, Number(e.stars) || 0)),
    theme: String(e.theme || '').slice(0, 20), score: Math.max(0, Math.min(1000000, Math.round(Number(e.score) || 0))),
    cleared: e.cleared !== false, stats: poseCleanStats_(e.stats) };
}

// 📸 Pose collection per look: Settings Poses_<Name> = {skin: {poseId: best %}}
function poseCollection_(name) {
  return jsonSetting_(getSettings_(), 'Poses_' + name, {});
}
function savePoseCollection(name, add) {
  if (!name) throw new Error('Pick a player first.');
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var all = poseCollection_(name), n = 0;
    Object.keys(add || {}).slice(0, 12).forEach(function (sk) {
      if (!/^[a-z]{2,12}$/.test(sk)) return;
      var box = all[sk] || (all[sk] = {});
      Object.keys(add[sk] || {}).slice(0, 200).forEach(function (id) {
        if (!/^[a-z0-9]{2,20}$/.test(id)) return;
        var v = Math.max(0, Math.min(100, Math.round(Number(add[sk][id]) || 0)));
        if (!box[id] || box[id] < v) { box[id] = v; n++; }
      });
    });
    if (n) saveSetting_('Poses_' + name, JSON.stringify(all));
    return { poses: all, added: n };
  } finally { lock.releaseLock(); }
}
// 📸 Photo Booth favourite DESIGN (layout, colours, text, sticker spots — never photos): Settings Booth_<Name>
function saveBoothDesign(name, json) {
  if (!name) throw new Error('Pick a player first.');
  var txt = String(json || '');
  if (txt.length > 8000) throw new Error('That design is too big to save.');
  var d; try { d = JSON.parse(txt); } catch (e) { throw new Error('That design could not be read.'); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('That design could not be read.');
  if (/data:|https?:/i.test(txt)) throw new Error('A design cannot hold pictures or links.');
  saveSetting_('Booth_' + name, txt);
  return { ok: true };
}

/* ================= 🖼️ WALL OF POSES (S3) =================
   Photos are kept ONLY when a grown-up types the Admin PIN. Each photo is saved twice in the family Drive folder
   "Pose Party Images - Consented only" (next to the spreadsheet; Settings PoseWallFolderId overrides):
     Original/  = the camera's own size      App/ = small copy the app shows on the Wall
   Tab "Pose Wall" = one row per photo. Taking a photo down (grown-up PIN) moves both files to the Drive bin + Shown = no. */
var POSE_WALL_TAB_ = 'Pose Wall';
var POSE_WALL_FOLDER_ = 'Pose Party Images - Consented only';
var POSE_WALL_HEAD_ = [['Photo ID', 'Made by the app'], ['Date', 'When the grown-up said OK'], ['Player', 'Who is in the photo (the player whose turn it was)'],
  ['Pose', 'Pose id'], ['Pose name', 'Pose name + emoji'], ['Match %', 'How close the pose was'], ['Look', 'Pose Party look'], ['Mode', 'Classic / Speed / Copy / Group / Dance'],
  ['Original file', 'Drive file id in Original/'], ['App file', 'Drive file id in App/'], ['Size', 'Original width × height'], ['Shown', 'yes = on the Wall · no = taken down']];
var POSE_WALL_W_ = POSE_WALL_HEAD_.length;
var POSE_JPEG_ = /^data:image\/jpeg;base64,([A-Za-z0-9+\/=]+)$/;

function poseWallSheet_() {
  var ss = ss_(), sh = ss.getSheetByName(POSE_WALL_TAB_);
  if (sh) return sh;
  sh = ss.insertSheet(POSE_WALL_TAB_);
  sh.appendRow(POSE_WALL_HEAD_.map(function (h) { return h[0]; }));
  try {
    var head = sh.getRange(1, 1, 1, POSE_WALL_W_);
    head.setBackground('#9D174D').setFontColor('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([POSE_WALL_HEAD_.map(function (h) { return h[1]; })]);
    sh.setRowHeight(1, 40); sh.setFrozenRows(1); sh.setFrozenColumns(3);
    sh.getRange(2, 1, sh.getMaxRows() - 1, POSE_WALL_W_).setNumberFormat('@').setFontSize(10);
    [150, 130, 100, 90, 160, 70, 80, 80, 260, 260, 100, 70].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
    sh.getRange(1, 1, sh.getMaxRows(), POSE_WALL_W_).applyRowBanding().setHeaderRowColor('#9D174D').setFirstRowColor('#FFFFFF').setSecondRowColor('#FDF2F8');
    sh.protect().setDescription('🔒 STEAM Playground — Pose Wall (app managed; take photos down in Pose Party with the grown-up PIN)').setWarningOnly(true);
  } catch (e) { Logger.log('poseWallSheet_: ' + e.message); }
  return sh;
}
function poseWallFolders_() {
  var id = String(getSettings_()['PoseWallFolderId'] || '').trim(), root;
  if (id) root = DriveApp.getFolderById(id);
  else {
    var home = DriveApp.getFileById(SHEET_ID).getParents().next(), it = home.getFoldersByName(POSE_WALL_FOLDER_);
    root = it.hasNext() ? it.next() : home.createFolder(POSE_WALL_FOLDER_);
  }
  var sub = function (n) { var f = root.getFoldersByName(n); return f.hasNext() ? f.next() : root.createFolder(n); };
  return { root: root, orig: sub('Original'), app: sub('App') };
}
function poseNow_() { try { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'); } catch (e) { return new Date().toISOString().slice(0, 16).replace('T', ' '); } }
// photos = [{player, orig, app, pose, poseName, pct, skin, mode, w, h}] (orig + app = JPEG data URLs), at most 6 at a time
function savePoseWall_(s, pin, photos) {
  if (!verifyAdminPin(pin)) throw new Error('That grown-up PIN is not right — no photos were kept.');
  var list = Array.isArray(photos) ? photos.slice(0, 6) : [];
  if (!list.length) throw new Error('Pick a photo first.');
  var clean = list.map(function (p) {
    var o = POSE_JPEG_.exec(String(p && p.orig || '')), a = POSE_JPEG_.exec(String(p && p.app || ''));
    if (!o || !a || o[1].length > 3000000 || a[1].length > 400000) throw new Error('A photo could not be read.');
    return { player: posePartyName_(s, p.player), o: o[1], a: a[1], pose: String(p.pose || '').replace(/[^a-z0-9~]/g, '').slice(0, 20),
      poseName: String(p.poseName || '').slice(0, 40), pct: Math.max(0, Math.min(100, Math.round(Number(p.pct) || 0))),
      skin: String(p.skin || '').replace(/[^a-z]/g, '').slice(0, 12), mode: String(p.mode || '').replace(/[^a-z]/g, '').slice(0, 10),
      size: Math.round(Number(p.w) || 0) + '×' + Math.round(Number(p.h) || 0) };
  });
  var F = poseWallFolders_(), sh = poseWallSheet_(), now = poseNow_(), lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var out = clean.map(function (p, i) {
      var id = 'PW-' + Utilities.getUuid().replace(/-/g, '').slice(0, 10), base = p.player + '_' + now.replace(/[^0-9]/g, '') + '_' + (p.pose || 'pose') + '_' + (i + 1);
      var fo = F.orig.createFile(Utilities.newBlob(Utilities.base64Decode(p.o), 'image/jpeg', base + '.jpg'));
      var fa = F.app.createFile(Utilities.newBlob(Utilities.base64Decode(p.a), 'image/jpeg', base + '_app.jpg'));
      sh.appendRow([id, now, p.player, p.pose, p.poseName, String(p.pct), p.skin, p.mode, fo.getId(), fa.getId(), p.size, 'yes']);
      return id;
    });
    return { added: out.length, ids: out };
  } finally { lock.releaseLock(); }
}
function poseWallRows_() {
  var sh = ss_().getSheetByName(POSE_WALL_TAB_);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, POSE_WALL_W_).getValues().map(function (r, i) {
    return { row: i + 2, id: String(r[0]), date: String(r[1]), player: String(r[2]), pose: String(r[3]), poseName: String(r[4]), pct: Number(r[5]) || 0,
      skin: String(r[6]), mode: String(r[7]), orig: String(r[8]), app: String(r[9]), shown: String(r[11]) !== 'no' };
  }).filter(function (o) { return o.id; });
}
// newest first, 18 a page; the small App copies come back as pictures (no Drive links on the page)
function getPoseWall_(player, page) {
  var all = poseWallRows_().filter(function (o) { return o.shown && (!player || o.player === player); }).reverse();
  var players = {}; poseWallRows_().forEach(function (o) { if (o.shown) players[o.player] = (players[o.player] || 0) + 1; });
  var pg = Math.max(0, Math.round(Number(page) || 0)), part = all.slice(pg * 18, pg * 18 + 18);
  return { total: all.length, page: pg, players: players, items: part.map(function (o) {
    var img = ''; try { img = 'data:image/jpeg;base64,' + Utilities.base64Encode(DriveApp.getFileById(o.app).getBlob().getBytes()); } catch (e) {}
    return { id: o.id, date: o.date, player: o.player, pose: o.pose, poseName: o.poseName, pct: o.pct, mode: o.mode, img: img };
  }) };
}
function hidePoseWallPhoto_(pin, id) {
  if (!verifyAdminPin(pin)) throw new Error('That grown-up PIN is not right.');
  var o = poseWallRows_().filter(function (r) { return r.id === id; })[0];
  if (!o) throw new Error('That photo is not on the Wall.');
  [o.orig, o.app].forEach(function (f) { try { DriveApp.getFileById(f).setTrashed(true); } catch (e) {} });
  ss_().getSheetByName(POSE_WALL_TAB_).getRange(o.row, POSE_WALL_W_).setValue('no');
  return { ok: true };
}

/* 🛠️ Pose Builder (S7): a player's own poses, Settings MyPoses_<Name> = JSON list (≤ 30) of {id, e, n, d, own, a{8 angles}} */
function saveMyPoses_(name, json) {
  if (!name) throw new Error('Pick a player first.');
  var list; try { list = JSON.parse(String(json || '[]')); } catch (e) { throw new Error('Those poses could not be read.'); }
  if (!Array.isArray(list)) throw new Error('Those poses could not be read.');
  var keys = ['lu', 'll', 'ru', 'rl', 'lt', 'ls', 'rt', 'rs'];
  var clean = list.slice(0, 30).map(function (p) {
    if (!p || typeof p !== 'object' || !/^my[a-z0-9]{1,12}$/.test(String(p.id))) return null;
    var a = {}, ok = true; keys.forEach(function (k) { var v = Number(p.a && p.a[k]); if (!isFinite(v)) ok = false; a[k] = ((Math.round(v) % 360) + 360) % 360; });
    if (!ok) return null;
    var o = { id: String(p.id), e: String(p.e || '🤸').slice(0, 4), n: String(p.n || 'My pose').replace(/[<>]/g, '').slice(0, 20), d: Math.max(1, Math.min(3, Math.round(Number(p.d) || 1))), own: !!p.own, a: a };
    if (p.b && typeof p.b === 'object') {   // 🧍 S8 body: lean (tk), head line (hd), side-on (sd)
      var tk = Number(p.b.tk), hd = Number(p.b.hd), sd = Number(p.b.sd);
      if (isFinite(tk)) { o.b = { tk: ((Math.round(tk) % 360) + 360) % 360, hd: isFinite(hd) ? ((Math.round(hd) % 360) + 360) % 360 : null, sd: isFinite(sd) ? Math.max(0.05, Math.min(1.2, Math.round(sd * 100) / 100)) : 0.76 }; }
    }
    return o;
  }).filter(Boolean);
  saveSetting_('MyPoses_' + name, JSON.stringify(clean));
  return { saved: clean.length };
}
// (11j-S8+modes-3+off-2) END OF PosePartyCode.gs

;
/* ===== PoseTest.gs ===== */
// PoseTest.gs — 📷 Pose Party step S1 (plan 11j): saves camera-test reports from PoseCam.html.
// Separate file so it doesn't clash with other chats editing Code.gs. Uses ss_() from Code.gs.
// Tab "Pose Tests" is made on first use. No photos are ever sent here — text only.

var POSE_TEST_HEAD_ = ['Date', 'Player', 'Device', 'Browser', 'Where', 'Camera', 'Pose finder', 'Runs on',
  'Pictures/sec', 'Find time', 'Most people', 'Body mode', 'Download', 'Full report'];

function savePoseTest(player, text, json) {
  var r = {};
  try { r = JSON.parse(json || '{}'); } catch (e) {}
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = poseTestSheet_();
    var row = [new Date(), String(player || '').slice(0, 40), r.device || '', r.browser || '', r.where || '',
      String(r.camera || '') + (r.cameraError ? ' — ' + r.cameraError : ''), r.detector || '', r.delegate || '',
      r.fps || '', r.detectMs || '', r.peopleMax || 0, r.bodyMode || '', r.download || '', String(text || '').slice(0, 5000)];
    sh.getRange(sh.getLastRow() + 1, 2, 1, row.length - 1).setNumberFormat('@'); // plain text: no auto dates
    sh.appendRow(row);
    sh.getRange(sh.getLastRow(), 1).setNumberFormat('yyyy-mm-dd hh:mm');
  } finally { lock.releaseLock(); }
  return true;
}

function poseTestSheet_() {
  var ss = ss_();
  var sh = ss.getSheetByName('Pose Tests');
  if (sh) return sh;
  sh = ss.insertSheet('Pose Tests');
  sh.getRange(1, 1, 1, POSE_TEST_HEAD_.length).setValues([POSE_TEST_HEAD_])
    .setFontWeight('bold').setBackground('#3b2391').setFontColor('#ffffff').setVerticalAlignment('middle');
  sh.setFrozenRows(1);
  sh.setRowHeight(1, 32);
  sh.setColumnWidth(1, 130);
  for (var c = 2; c < POSE_TEST_HEAD_.length; c++) sh.setColumnWidth(c, 120);
  sh.setColumnWidth(POSE_TEST_HEAD_.length, 420);
  sh.getRange('N:N').setWrap(true);
  return sh;
}
// END OF PoseTest.gs

;
/* ===== ArtifactoryCode.gs ===== */
// ArtifactoryCode.gs — 🏭 Artifactory (artifact + factory): the maker app's server side.
// Own file because Code.gs is past ~300 KB. Same global scope as Code.gs (uses getSettings, saveSetting, activePlayers_, …).
//  · Materials are COUNTS, never a log: Settings `Bag_<Name>` = {"oak": 3, …, "_d": "yyyy-MM-dd" (last daily delivery)} and
//    `FamilyShelf` = {"m": {mat: n}, "req": [{id, by, mat, n, got, at}]} (requests capped at 20).
//  · Crafted things live in the tab "Artifacts" (one row per item; Look / Materials / Tools / Owners / Team / Votes as JSON).
//  · Outfits: Settings `Outfits_<Name>` = [{n: name, av: avatar}] (≤ 6).
//  · Crafted wearables are worn through the avatar's `cw` field ({head|neck|wrist|ring|hand: {id, …look}}); the server always
//    copies the look from the Artifacts row (artWear_) so nobody can wear a thing they don't own.
//  · Blueprint challenges save on the Archive board `artifactory` (Theme = "<station> · <thing>", best per station in the detail card).

/* ---------- materials ---------- */
// id: [icon, name, group]. Keep in step with Artifactory.html ART.MATS and AvatarKit ART_MAT (colours).
const ART_MATS_ = {
  oak: ['🪵', 'Oak', 'wood'], bamboo: ['🎋', 'Bamboo', 'wood'], teak: ['🟫', 'Teak', 'wood'],
  iron: ['⚙️', 'Iron', 'metal'], copper: ['🟠', 'Copper', 'metal'], tin: ['🥫', 'Tin', 'metal'], bronze: ['🥉', 'Bronze', 'metal'], silver: ['🥈', 'Silver', 'metal'], gold: ['🥇', 'Gold', 'metal'],
  granite: ['🪨', 'Granite', 'stone'], jade: ['💚', 'Jade', 'stone'], crystal: ['💎', 'Crystal', 'stone'], ruby: ['❤️', 'Ruby', 'stone'], sapphire: ['💙', 'Sapphire', 'stone'], amethyst: ['💜', 'Amethyst', 'stone'],
  clay: ['🏺', 'Clay', 'craft'], fabric: ['🧶', 'Fabric', 'craft'], leather: ['👜', 'Leather-look', 'craft'], glass: ['🫙', 'Glass', 'craft'], filament: ['🧵', 'Plastic filament', 'craft'],
  led: ['💡', 'LEDs', 'parts'], battery: ['🔋', 'Batteries', 'parts'], paint: ['🎨', 'Paint', 'finish'], varnish: ['✨', 'Varnish', 'finish'], dye: ['🧪', 'Dyes', 'finish'],
  flower: ['🌸', 'Flowers', 'nature'], sand: ['⏳', 'Sand', 'nature'],
  zinc: ['🔘', 'Zinc', 'metal'], carbon: ['⚫', 'Charcoal', 'nature'], cobalt: ['🔵', 'Cobalt', 'nature'], alum: ['🧂', 'Alum', 'craft'],
  brass: ['🎺', 'Brass', 'metal'], steel: ['🔩', 'Steel', 'metal'], sglass: ['🔷', 'Blue glass', 'craft'], fdye: ['🌈', 'Fixed dye', 'finish'],   // 🧪 bp-5 lab
};
const ART_STARTER_ = { oak: 6, bamboo: 4, teak: 2, copper: 4, tin: 2, silver: 3, gold: 3, iron: 2, granite: 3, jade: 2, crystal: 2, ruby: 1, amethyst: 1, paint: 6, varnish: 3, clay: 3, fabric: 2, sand: 2 };
// daily delivery: 3 picks, common things more often
const ART_DAILY_ = ['oak', 'oak', 'bamboo', 'bamboo', 'teak', 'copper', 'copper', 'tin', 'iron', 'silver', 'gold', 'granite', 'granite', 'jade', 'crystal', 'ruby', 'sapphire', 'amethyst', 'paint', 'paint', 'varnish', 'clay', 'fabric', 'sand', 'led', 'battery', 'flower', 'dye', 'zinc', 'carbon', 'cobalt', 'alum'];
const ART_BAG_MAX_ = 999;

/* ---------- what each station makes ---------- */
// kind: [station, wear slot ('' = not worn), main cost, name, icon, what it's for]
const ART_KINDS_ = {
  cup: ['lathe', 'hand', 2, 'Cup', '🥤', 'Hold it — or put it on a shelf'],
  bangle: ['lathe', 'wrist', 1, 'Bangle', '⭕', 'Wear it on your wrist'],
  pen: ['lathe', 'hand', 1, 'Pen', '🖊️', 'Hold it — a maker always has a pen'],
  yoyo: ['lathe', 'hand', 1, 'Yo-yo', '🪀', 'Hold it and do tricks'],
  piece: ['lathe', 'hand', 1, 'Chess piece', '♟️', 'A game piece — game skins come later'],
  trophy: ['lathe', 'hand', 3, 'Trophy', '🏆', 'Hold it high!'],
  ball: ['lathe', 'hand', 2, 'Ball', '⚽', 'Hold it — or play catch'],
  tbowl: ['lathe', '', 2, 'Turned bowl', '🥣', 'A wooden bowl, hollowed on the lathe'],
  box: ['lathe', '', 2, 'Lidded box', '🫙', 'A round box with a lid for your treasures'],
  goblet: ['lathe', 'hand', 2, 'Goblet', '🍷', 'A cup on a stem — raise a toast!'],
  gem: ['stone', '', 0, 'Gem', '💎', 'A loose gem — set it later or keep it'],
  ring: ['stone', 'ring', 1, 'Ring', '💍', 'Wear it on your finger'],
  necklace: ['stone', 'neck', 1, 'Necklace', '📿', 'Wear it round your neck'],
  crown: ['stone', 'head', 3, 'Crown', '👑', 'Wear it on your head'],
  tag: ['stone', '', 1, 'Pet tag', '🏷️', 'A tag for your pet'],
  // round 2 (af-2): the rest of the Machine Hall
  board: ['planer', 'hand', 1, 'Name board', '🪵', 'Hold it or hang it — engrave your name'],
  frame: ['planer', 'hand', 2, 'Picture frame', '🖼️', 'A frame for your best picture'],
  stand: ['planer', 'hand', 2, 'Display stand', '🏛️', 'Show off your best thing'],
  badge: ['weld', 'neck', 1, 'Hero badge', '🛡️', 'Pin it on'],
  robot: ['weld', 'hand', 2, 'Mini robot', '🤖', 'A little metal friend to hold'],
  sign: ['weld', 'hand', 2, 'Name sign', '🪧', 'Hold up your name'],
  medal: ['forge', 'neck', 1, 'Medal', '🏅', 'Wear it round your neck'],
  key: ['forge', 'hand', 1, 'Key', '🗝️', 'A key you forged yourself'],
  charm: ['forge', 'neck', 1, 'Heart charm', '💖', 'Wear it round your neck'],
  bowl: ['pottery', 'hand', 2, 'Bowl', '🥣', 'Hold it — or fill it with snacks'],
  vase: ['pottery', 'hand', 3, 'Vase', '🏺', 'For flowers'],
  petbowl: ['pottery', '', 2, 'Pet bowl', '🐾', 'A bowl for your pet'],
  scarf: ['sew', 'neck', 1, 'Scarf', '🧣', 'Wear it round your neck'],
  cape: ['sew', 'back', 2, 'Cape', '🦸', 'Wear it on your back'],
  bag: ['sew', 'hand', 2, 'Bag', '👜', 'Carry it'],
  flag: ['sew', 'hand', 1, 'Flag', '🚩', 'Wave it'],
  lantern: ['light', 'hand', 1, 'Lantern', '🏮', 'A glowing light to hold'],
  // round 3 (af-3): HandCraft Room — a 7th entry = the only materials this kind takes
  spoon: ['whittle', 'hand', 1, 'Spoon', '🥄', 'Stir your cocoa with it'],
  whistle: ['whittle', 'hand', 1, 'Whistle', '🎶', 'Blow it — tweet!'],
  figure: ['whittle', 'hand', 1, 'Carved figure', '🗿', 'A little wooden friend'],
  owl: ['whittle', 'hand', 1, 'Owl', '🦉', 'A wise little owl'], fish: ['whittle', 'hand', 1, 'Fish', '🐟', 'A fish that never needs water'], cat: ['whittle', 'hand', 1, 'Cat', '🐱', 'A cat that sits still'], boat: ['whittle', 'hand', 1, 'Boat', '⛵', 'A little sailing boat'], bear: ['whittle', 'hand', 1, 'Bear', '🐻', 'A friendly bear'], turtle: ['whittle', 'hand', 1, 'Turtle', '🐢', 'A slow and steady turtle'],   // 🔪 bp-3 carved figures
  pshape: ['print', 'hand', 1, '3D-printed shape', '🔷', 'Any shape you draw, printed'],
  pspin: ['print', 'hand', 2, '3D-printed tower', '🗼', 'A spun shape, printed layer by layer'],
  basket: ['nature', 'hand', 2, 'Basket', '🧺', 'Carry your treasures', ['bamboo']],
  hat: ['nature', 'head', 2, 'Bamboo hat', '👒', 'Wear it in the sun', ['bamboo']],
  fcharm: ['nature', 'neck', 2, 'Flower charm', '🌸', 'Flowers pressed in clear resin', ['flower']],
};
const ART_STATIONS_ = { lathe: ['🌀', 'Lathe'], finish: ['🎨', 'Finish bench'], stone: ['💎', 'Stone polishing'], planer: ['🪚', 'Planer + sander'], weld: ['🔥', 'Welding'], forge: ['⚒️', 'Forge'], pottery: ['🏺', 'Pottery wheel'], sew: ['🧵', 'Sewing + loom'], light: ['🔌', 'Light-up bench'], whittle: ['🔪', 'Whittling'], print: ['🖨️', '3D printing'], nature: ['🌿', 'Nature crafts'], lab: ['🧪', 'Material lab'] };
// what each round-2 station takes (the player picks one; the kind says how many)
const ART_STATION_MATS_ = { whittle: ['oak', 'bamboo', 'teak'], print: ['filament'], nature: ['bamboo', 'flower'], planer: ['oak', 'bamboo', 'teak'], weld: ['iron', 'copper', 'tin', 'bronze', 'silver', 'gold', 'brass', 'steel'], forge: ['iron', 'copper', 'tin', 'bronze', 'silver', 'gold', 'brass', 'steel'], pottery: ['clay'], sew: ['fabric', 'leather'] };
// round 2 opening gift (once per bag): materials for the new machines
const ART_GIFT2_ = { iron: 3, copper: 2, clay: 6, fabric: 4, led: 3, battery: 3, glass: 2, dye: 2 };
const ART_GIFT3_ = { filament: 5, flower: 5, sand: 3, bamboo: 3, oak: 2 };   // af-3 opening gift: HandCraft Room
// 🧪 material lab recipes (keep in step with Artifactory.html AF.LAB)
const ART_LAB_ = { bronze: { in: { copper: 2, tin: 1 }, out: { bronze: 2 } }, glass: { in: { sand: 2 }, out: { glass: 1 } }, dye: { in: { flower: 1 }, out: { dye: 2 } }, paint: { in: { dye: 1 }, out: { paint: 2 } },
  brass: { in: { copper: 2, zinc: 1 }, out: { brass: 2 } }, steel: { in: { iron: 2, carbon: 1 }, out: { steel: 2 } }, sglass: { in: { sand: 2, cobalt: 1 }, out: { sglass: 1 } }, fdye: { in: { dye: 1, alum: 1 }, out: { fdye: 2 } } };   // 🧪 bp-5
const ART_LATHE_MATS_ = ['oak', 'bamboo', 'teak', 'copper', 'tin', 'silver', 'gold', 'granite', 'jade'];
const ART_STONES_ = ['granite', 'jade', 'crystal', 'ruby', 'sapphire', 'amethyst'];
const ART_SETTINGS_ = ['copper', 'tin', 'iron', 'bronze', 'silver', 'gold'];
const ART_PER_PLAYER_ = 60;
const ART_WEAR_SLOTS_ = ['head', 'neck', 'wrist', 'ring', 'hand', 'back'];

/* ---------- tab: Artifacts ---------- */
const ART_TAB = 'Artifacts';
const ART_COL = { id: 0, maker: 1, station: 2, kind: 3, name: 4, look: 5, mats: 6, tools: 7, owners: 8, team: 9, made: 10, stars: 11, from: 12, show: 13, votes: 14, deleted: 15, desc: 16 };
const ART_HEADERS = [
  ['Item ID', 'itemId', 'Made by the app. Do not edit.'],
  ['Maker', 'maker', 'Who made it (Profiles name)'],
  ['Station', 'station', 'lathe · finish · stone … (where it was made)'],
  ['Kind', 'kind', 'cup · bangle · pen · yoyo · piece · trophy · ball · gem · ring · necklace · crown · tag'],
  ['Name', 'name', 'The name the maker gave it'],
  ['Look', 'look', 'Shape, material, paint, gem … (JSON)'],
  ['Materials', 'materials', 'Materials used, as counts (JSON)'],
  ['Tools', 'tools', 'Stations used, as a JSON list'],
  ['Owners', 'owners', 'Who has it (JSON list)'],
  ['Team', 'team', 'Made together with (JSON list)'],
  ['Made', 'made', 'yyyy-MM-dd HH:mm'],
  ['Stars', 'stars', 'Best blueprint stars 0-3'],
  ['From', 'from', 'Remix of this item ID'],
  ['In the show', 'inShow', 'yes = in the Design Show'],
  ['Votes', 'votes', 'JSON {voter: stars 1-3}'],
  ['Deleted', 'deleted', 'yes = the maker removed it'],
  ['Story', 'desc', 'What the maker wrote about it (optional, bp-1)'],
];
const ART_WIDTH = ART_HEADERS.length;
function artSheet_() {
  let sh = ss_().getSheetByName(ART_TAB);
  if (!sh) {
    sh = ss_().insertSheet(ART_TAB);
    sh.getRange(1, 1, 1, ART_WIDTH).setValues([ART_HEADERS.map(h => h[0] + '\n' + h[1])]);
    styleArtifactsSheet();
  }
  return sh;
}
// Look of the Artifacts tab (sheet standard). Safe to re-run from the editor.
function styleArtifactsSheet() {
  const sh = ss_().getSheetByName(ART_TAB);
  if (!sh) return;
  try {
    const head = sh.getRange(1, 1, 1, ART_WIDTH);
    head.setValues([ART_HEADERS.map(h => '🔒 ' + h[0] + '\n' + h[1])])
      .setBackground('#7C3AED').setFontColor('#FFFFFF').setFontWeight('bold')
      .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([ART_HEADERS.map(h => h[2])]);
    sh.setRowHeight(1, 46); sh.setFrozenRows(1); sh.setFrozenColumns(2);
    sh.getRange(2, 1, sh.getMaxRows() - 1, ART_WIDTH).setNumberFormat('@').setFontSize(10).setVerticalAlignment('middle').setWrap(false);
    [150, 110, 80, 80, 150, 240, 160, 140, 160, 120, 130, 60, 120, 70, 160, 70, 260].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getRange(2, 1, sh.getMaxRows() - 1, 1).setFontFamily('Roboto Mono').setFontColor('#757575');
    sh.getBandings().forEach(b => b.remove());
    sh.getRange(1, 1, sh.getMaxRows(), ART_WIDTH).applyRowBanding().setHeaderRowColor('#7C3AED').setFirstRowColor('#FFFFFF').setSecondRowColor('#F3EEFF');
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET)
      .filter(p => String(p.getDescription()).indexOf('🔒 STEAM Playground') === 0).forEach(p => p.remove());
    sh.protect().setDescription('🔒 STEAM Playground — Artifacts (app managed)').setWarningOnly(true);
  } catch (e) {
    Logger.log('styleArtifactsSheet: ' + e.message);
  }
}
let ARTS_MEMO_ = null;
function artRows_() {
  if (ARTS_MEMO_ && ARTS_MEMO_.ss === ss_()) return ARTS_MEMO_.rows;
  const sh = ss_().getSheetByName(ART_TAB), C = ART_COL;
  let rows = [];
  if (sh && sh.getLastRow() > 1) {
    const j = (v, f) => { try { const x = JSON.parse(v || ''); return x == null ? f : x; } catch (e) { return f; } };
    rows = sh.getRange(2, 1, sh.getLastRow() - 1, ART_WIDTH).getValues().map((r, i) => ({
      row: i + 2, id: String(r[C.id]).trim(), maker: String(r[C.maker]), station: String(r[C.station]), kind: String(r[C.kind]), name: String(r[C.name]),
      look: j(r[C.look], {}), mats: j(r[C.mats], {}), tools: j(r[C.tools], []), owners: j(r[C.owners], []), team: j(r[C.team], []), made: String(r[C.made]),
      stars: Number(r[C.stars]) || 0, from: String(r[C.from] || ''), show: String(r[C.show]).toLowerCase() === 'yes', votes: j(r[C.votes], {}),
      deleted: String(r[C.deleted]).toLowerCase() === 'yes', desc: String(r[C.desc] || '') })).filter(a => a.id && !a.deleted && ART_KINDS_[a.kind]);
  }
  ARTS_MEMO_ = { ss: ss_(), rows: rows };
  return rows;
}
function writeArt_(a) {
  const sh = artSheet_(), row = [a.id, a.maker, a.station, a.kind, a.name, JSON.stringify(a.look || {}), JSON.stringify(a.mats || {}), JSON.stringify(a.tools || []), JSON.stringify(a.owners || []),
    JSON.stringify(a.team || []), a.made, String(a.stars || 0), a.from || '', a.show ? 'yes' : '', JSON.stringify(a.votes || {}), a.deleted ? 'yes' : '', a.desc || ''];
  try { if (!sh.getRange(1, ART_WIDTH, 1, 1).getValues()[0][0]) { const h = ART_HEADERS[ART_WIDTH - 1]; sh.getRange(1, ART_WIDTH, 1, 1).setValues([['🔒 ' + h[0] + '\n' + h[1]]]); } } catch (e) {}   // 📝 the Story column (bp-1) on an older tab
  if (a.row) sh.getRange(a.row, 1, 1, ART_WIDTH).setValues([row]);
  else { const r = sh.getLastRow() + 1; sh.getRange(r, 1, 1, ART_WIDTH).setNumberFormat('@').setValues([row]); a.row = r; }
  ARTS_MEMO_ = null;
}
function publicArt_(a) {
  return { id: a.id, maker: a.maker, station: a.station, kind: a.kind, name: a.name, look: a.look, mats: a.mats, tools: a.tools, owners: a.owners, team: a.team, made: a.made, stars: a.stars, from: a.from, desc: a.desc || '', show: a.show, votes: a.show ? a.votes || {} : {} };
}
function artsOf_(name) { return artRows_().filter(a => a.owners.indexOf(name) !== -1); }

/* ---------- looks (kept small and safe) ---------- */
const ART_HEX_ = /^#[0-9a-fA-F]{6}$/;
function artInt_(v, lo, hi) { const n = Math.floor(Number(v)); return isNaN(n) ? lo : Math.max(lo, Math.min(hi, n)); }
// {k kind, m material, p profile (16 × 0-20, lathe), c paint, v varnish, s stickers, e engraving, g gem, cut, q quality, gl glow}
function cleanArtLook_(kind, look) {
  look = look || {};
  const out = { k: kind };
  if (ART_MATS_[look.m]) out.m = String(look.m);
  if (Array.isArray(look.p)) { const p = look.p.slice(0, 24).map(x => artInt_(x, 0, 20)); if (p.length >= 6) out.p = p; }
  if (Array.isArray(look.pi)) { const pi = look.pi.slice(0, 16).map(x => artInt_(x, 0, 20)); if (pi.length === 16 && pi.some(v => v > 0)) out.pi = pi; }   // 🌀 hollow inside (bp-1)
  if (ART_TESTS_[look.br]) out.br = String(look.br);   // 💥 broken by a test (bp-5)
  if (look.kg) out.kg = 1;   // ✨ kintsugi gold seams
  if (look.rp) out.rp = artInt_(look.rp, 0, 99);   // 🔧 times repaired
  if (/^[0-9a-f]{64}$/.test(String(look.fg || ''))) out.fg = String(look.fg);   // ⚒️ the forged shape, 16×16 (bp-2)
  if (look.tc != null) out.tc = artInt_(look.tc, 0, 3);   // 🌈 temper colour
  if (Array.isArray(look.tw) && look.tw.length === 2) out.tw = look.tw.map(x => artInt_(x, 0, 15));   // 🌪️ twisted part
  if (ART_HEX_.test(String(look.c || ''))) out.c = String(look.c);
  if (look.v) out.v = 1;
  if (Array.isArray(look.s)) { const s = look.s.slice(0, 3).map(x => artInt_(x, 0, 7)); if (s.length) out.s = s; }
  const e = String(look.e || '').replace(/[<>"'`\\]/g, '').trim().slice(0, 12); if (e) out.e = e;
  if (ART_STONES_.indexOf(look.g) !== -1) out.g = String(look.g);
  if (look.cut != null) out.cut = artInt_(look.cut, 0, 4);
  if (look.q != null) out.q = artInt_(look.q, 0, 100);
  if (look.gl) out.gl = 1;
  if (look.th != null) out.th = artInt_(look.th, 0, 20);
  if (/^[01]{36}$/.test(String(look.wv || ''))) out.wv = String(look.wv);
  if (ART_HEX_.test(String(look.c2 || ''))) out.c2 = String(look.c2);
  if (ART_HEX_.test(String(look.lc || ''))) out.lc = String(look.lc);
  if (Number(look.ku) > 0) out.ku = Math.floor(Number(look.ku));
  if (Array.isArray(look.ol) && look.ol.length === 24) out.ol = look.ol.map(x => artInt_(x, 1, 20));
  if (Array.isArray(look.fl)) { const fl = look.fl.slice(0, 3).filter(f => Array.isArray(f)).map(f => [artInt_(f[0], 0, 20), artInt_(f[1], 0, 20)]); if (fl.length) out.fl = fl; }
  return out;
}
// Avatar `cw` (crafted wear) structure check — ownership is checked in artWear_ (saveAvatar / outfits).
function cleanCraftWear_(cw) {
  if (!cw || typeof cw !== 'object') return null;
  const out = {};
  ART_WEAR_SLOTS_.forEach(slot => {
    const it = cw[slot]; if (!it || typeof it !== 'object' || !it.id) return;
    const kind = String(it.k || ''); if (!ART_KINDS_[kind] || ART_KINDS_[kind][1] !== slot) return;
    const look = cleanArtLook_(kind, it); look.id = String(it.id).slice(0, 24); out[slot] = look;
  });
  return Object.keys(out).length ? out : null;
}
// Only things this player owns can be worn; the look always comes from the Artifacts row.
function artWear_(name, cw) {
  const clean = cleanCraftWear_(cw); if (!clean) return null;
  const mine = artsOf_(name), out = {};
  Object.keys(clean).forEach(slot => { const a = mine.find(x => x.id === clean[slot].id); if (a && !a.look.br && ART_KINDS_[a.kind][1] === slot) out[slot] = Object.assign(cleanArtLook_(a.kind, a.look), { id: a.id }); });
  return Object.keys(out).length ? out : null;
}

/* ---------- bag + family shelf (counts) ---------- */
function artBag_(st, name) {
  let b = null; try { b = JSON.parse(st['Bag_' + name] || ''); } catch (e) { b = null; }
  if (!b || typeof b !== 'object') b = Object.assign({}, ART_STARTER_);
  const out = {}; Object.keys(ART_MATS_).forEach(m => { const n = artInt_(b[m], 0, ART_BAG_MAX_); if (n) out[m] = n; });
  if (b._d) out._d = String(b._d);
  if (!b._g2) { artAdd_(out, ART_GIFT2_); }   // af-2 opening gift for the new machines (kept once the bag is saved)
  out._g2 = 1;
  if (!b._g3) { artAdd_(out, ART_GIFT3_); }
  out._g3 = 1;
  if (!b._g5) { artAdd_(out, ART_GIFT5_); }   // 🧪 bp-5 lab gift
  out._g5 = 1;
  if (b._dd === today_()) out._dn = artInt_(b._dn, 0, 999), out._dd = String(b._dd);   // game drops today (R4)
  if (b._wd === today_()) out._wn = artInt_(b._wn, 0, 99), out._wd = String(b._wd);   // 📝 story bonuses today (bp-1)
  if (b._bd === today_()) out._bn = artInt_(b._bn, 0, 999), out._bd = String(b._bd);   // 🧩 pb-r1c Tock's gifts today (Boxstery)
  return out;
}
function artSaveBag_(name, bag) { saveSetting_('Bag_' + name, JSON.stringify(bag)); return bag; }
function artShelfOf_(st) {
  let s = null; try { s = JSON.parse(st.FamilyShelf || ''); } catch (e) { s = null; }
  s = s && typeof s === 'object' ? s : {};
  const m = {}; Object.keys(ART_MATS_).forEach(k => { const n = artInt_((s.m || {})[k], 0, ART_BAG_MAX_); if (n) m[k] = n; });
  const req = (Array.isArray(s.req) ? s.req : []).filter(r => r && ART_MATS_[r.mat]).slice(-20).map(r => ({ id: String(r.id), by: String(r.by), mat: String(r.mat), n: artInt_(r.n, 1, 20), got: artInt_(r.got, 0, 20), at: Number(r.at) || 0 }));
  return { m: m, req: req };
}
function artSaveShelf_(s) { saveSetting_('FamilyShelf', JSON.stringify(s)); return s; }
function artTake_(bag, cost) {   // cost = {mat: n} → throws if short
  Object.keys(cost).forEach(m => { if ((bag[m] || 0) < cost[m]) throw new Error('Not enough ' + ART_MATS_[m][1].toLowerCase() + ' — you have ' + (bag[m] || 0) + ', need ' + cost[m] + '.'); });
  Object.keys(cost).forEach(m => { bag[m] = (bag[m] || 0) - cost[m]; if (!bag[m]) delete bag[m]; });
  return bag;
}
function artAdd_(bag, add) { Object.keys(add || {}).forEach(m => { if (ART_MATS_[m]) bag[m] = Math.min(ART_BAG_MAX_, (bag[m] || 0) + artInt_(add[m], 0, ART_BAG_MAX_)); if (!bag[m]) delete bag[m]; }); return bag; }

/* ---------- boot ---------- */
function getArtifactoryData(player) {
  const out = getLevelGameData('artifactory', player);
  const players = activePlayers_(listProfilesFull()), st = out.settings || getSettings_();
  const me = player && players.some(p => p.Name === player) ? player : '';
  const items = me ? itemsFor_(me, players) : { owned: {}, ways: {} };
  out.player = me;
  out.bag = me ? artBag_(st, me) : {};
  out.dailyReady = !!me && out.bag._d !== today_();
  out.shelf = artShelfOf_(st);
  out.arts = me ? artsOf_(me).map(publicArt_) : [];
  out.items = { lines: itemMeta_(), owned: items.owned, ways: items.ways, seen: me ? seenFor_(st, me) : {} };
  out.outfits = me ? jsonSetting_(st, 'Outfits_' + me, []) : [];
  out.hasPin = !!(me && hasPlayerPin_(me, st));
  out.creations = creationRows_().filter(c => players.some(p => p.Name === c.maker)).map(c => publicCreation_(c, me));   // 🔨 Furniture Workshop area
  out.giftsLeft = me ? giftsLeft_(st, me) : 0;
  out.mats = ART_MATS_; out.kinds = ART_KINDS_;
  out.show = artShowList_(players);   // 🎭 Design Show (af-4)
  out.dropsLeft = me ? ART_DROP_CAP_ - (out.bag._dd === today_() ? out.bag._dn || 0 : 0) : 0;
  out.bp = me ? jsonSetting_(st, 'ArtBP_' + me, {}) : {};   // 📘 best ⭐ per blueprint (bp-1)
  out.chal = jsonSetting_(st, 'ArtChal', {});              // 🏆 family top 5 per challenge
  out.descLeft = me ? ART_DESC_CAP_ - (out.bag._wd === today_() ? out.bag._wn || 0 : 0) : 0;
  const dl = me ? jsonSetting_(st, 'ArtDaily_' + me, {}) : {};   // 📅 🏅 👪 (bp-4)
  out.daily = { id: artDailyId_(), done: dl.d === today_(), streak: dl.d === today_() || dl.d === artYesterday_() ? dl.s || 0 : 0, best: dl.best || 0 };
  out.fam = jsonSetting_(st, 'ArtFamBP', []);
  return out;
}
function checkArtPlayer_(name) { checkPlayer_(name); }

/* ---------- 🎁 daily delivery: 3 materials once a day ---------- */
function artClaimDaily(name) {
  checkArtPlayer_(name);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const bag = artBag_(getSettings_(), name), day = today_();
    if (bag._d === day) return { bag: bag, got: {}, already: true };
    const got = {}; let h = 0; const key = name + day; for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
    for (let i = 0; i < 3; i++) { h = (h * 1103515245 + 12345) >>> 0; const m = ART_DAILY_[h % ART_DAILY_.length]; got[m] = (got[m] || 0) + 1; }
    artAdd_(bag, got); bag._d = day; artSaveBag_(name, bag);
    safeRecordFeats_(name, 'artifactory', { daily: 1 });
    return { bag: bag, got: got };
  } finally { lock.releaseLock(); }
}

/* ---------- 🔨 make something ---------- */
// req = {station, kind, mat, setting (stone station: metal for the setting), look, name, blueprint: {level, score, stars, timeSec}}
function artCraft(name, req) {
  checkArtPlayer_(name);
  req = req || {};
  const kind = String(req.kind || ''), K = ART_KINDS_[kind];
  if (!K) throw new Error('Pick something to make.');
  const station = K[0], cost = {};
  if (station === 'lathe') {
    if (ART_LATHE_MATS_.indexOf(req.mat) === -1) throw new Error('Pick a blank to turn.');
    cost[req.mat] = K[2];
  } else if (station === 'stone') {
    if (ART_STONES_.indexOf(req.mat) === -1) throw new Error('Pick a rough stone.');
    cost[req.mat] = 1;
    if (K[2]) { if (ART_SETTINGS_.indexOf(req.setting) === -1) throw new Error('Pick a metal for the setting.'); cost[req.setting] = (cost[req.setting] || 0) + K[2]; }
  } else if (station === 'light') {
    cost.glass = 1; cost.led = 1; cost.battery = 1;
  } else if (ART_STATION_MATS_[station]) {
    if ((K[6] || ART_STATION_MATS_[station]).indexOf(req.mat) === -1) throw new Error('Pick what to make it from.');
    cost[req.mat] = K[2];
  }
  const need = ART_BP_NEED_[String(req.bp || '')];   // 🧪 bp-5
  if (need && req.blueprint) { if (station === 'forge' || station === 'weld') { if (req.mat !== need) throw new Error('This blueprint is made of ' + ART_MATS_[need][1] + ' — make it in the 🧪 Material lab.'); } else if (station === 'light') { delete cost.glass; cost[need] = 1; } else cost[need] = (cost[need] || 0) + 1; }
  const live = activePlayers_(listProfilesFull()).map(p => p.Name);
  const team = (Array.isArray(req.team) ? req.team : []).map(String).filter((n, i, a) => n !== name && live.indexOf(n) !== -1 && a.indexOf(n) === i).slice(0, 3);   // 🤝 team project
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    if (artRows_().filter(a => a.maker === name).length >= ART_PER_PLAYER_) throw new Error('Your maker shelf is full (' + ART_PER_PLAYER_ + ' things) — recycle one first.');
    const bag = artTake_(artBag_(getSettings_(), name), cost);
    const look = cleanArtLook_(kind, req.look);
    if (station === 'lathe') { look.m = req.mat; delete look.g; }
    if (station === 'stone') { look.g = req.mat; if (K[2]) look.m = req.setting; else delete look.m; }
    if (ART_STATION_MATS_[station]) { look.m = req.mat; delete look.g; }
    delete look.ku;   // 🏺 the kiln takes the same ~5 s waiting step as every machine (Aowu 2026-11-09)
    if (station === 'light') { look.gl = 1; if (!look.lc) look.lc = '#FFE45C'; }
    var bp = req.blueprint && typeof req.blueprint === 'object' ? req.blueprint : null;
    var stars = bp ? artInt_(bp.stars, 0, 3) : 0;
    const title = String(req.name || '').replace(/[<>"`\\]/g, '').trim().slice(0, 28) || (name + "'s " + ART_KINDS_[kind][3]);
    const desc = artCleanDesc_(req.desc), descGot = artDescReward_(bag, desc);   // 📝 writing a story about it gives a little material back
    const a = { id: 'a' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), maker: name, station: station, kind: kind, name: title, look: look, mats: cost,
      tools: [station], owners: [name].concat(team), team: team, made: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'), stars: stars, from: '', show: false, votes: {}, desc: desc };
    writeArt_(a); artSaveBag_(name, bag);
    var bpInfo = bp && ART_BP_ID_.test(String(req.bp || '')) ? artSaveBP_(name, String(req.bp), stars, artInt_(bp.score, 0, 100000), artInt_(bp.timeSec, 0, 36000)) : null;
    var stats = { made: 1, games: 1 }; stats[station] = 1; if (team.length) stats.team = 1;
    if (kind === 'gem' || station === 'stone') stats.gems = 1;
    if (station === 'light') stats.glows = 1;
    var res = { item: publicArt_(a), bag: bag, descGot: descGot }, theme = ART_STATIONS_[station][0] + ' ' + ART_STATIONS_[station][1] + ' · ' + ART_KINDS_[kind][3] + (bpInfo ? ' · ' + bpInfo.label : '');
    if (bpInfo) { res.bp = bpInfo.bp; res.chal = bpInfo.chal; res.daily = bpInfo.daily; res.stamp = bpInfo.stamp; if (bpInfo.bag) res.bag = bpInfo.bag; if (bpInfo.fam) res.fam = bpInfo.fam; }
    if (bpInfo && bpInfo.daily) stats.bpDaily = 1; if (bpInfo && bpInfo.stamp) stats.bpPages = 1;
    if (bp) { stats.blueprints = 1; if (stars === 3) { stats.perfect = 1; if (station === 'lathe') stats.latheStars = 1; if (station === 'stone') stats.stoneStars = 1; } }
  } finally { lock.releaseLock(); }
  team.forEach(n => safeRecordFeats_(n, 'artifactory', { team: 1 }));
  if (bpInfo && bpInfo.famMaker) safeRecordFeats_(bpInfo.famMaker, 'artifactory', { bpCopied: 1 });   // 👪 the maker gets ⭐ when someone copies their blueprint
  return artAfter_(name, res, bp, stars, stats, theme);   // the Archive save takes the lock itself, so it runs after ours is released
}
function artAfter_(name, res, bp, stars, stats, theme) {
  if (bp) {
    res.level = saveLevelResult('artifactory', name, artInt_(bp.level, 0, 5), { score: artInt_(bp.score, 0, 100000), stars: stars, timeSec: artInt_(bp.timeSec, 0, 36000), theme: theme, cleared: stars > 0, stats: stats });
    res.feats = res.level.feats;
  } else res.feats = safeRecordFeats_(name, 'artifactory', stats);
  return res;
}

/* ---------- 🎨 finish bench: paint, varnish, stickers, engrave ---------- */
// fin = {c, v, s, e, coats, blueprint: {level, score, stars, timeSec}}
function artFinish(name, id, fin) {
  checkArtPlayer_(name);
  fin = fin || {};
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const a = artRows_().find(x => x.id === String(id));
    if (!a || a.owners.indexOf(name) === -1) throw new Error('You don\'t have that one.');
    if (a.maker !== name) throw new Error('Only ' + a.maker + ' can change this one — ✨ Remix comes later!');
    const cost = {};
    const col = ART_HEX_.test(String(fin.c || '')) ? String(fin.c) : '';
    if (col && col !== a.look.c) cost.paint = artInt_(fin.coats, 1, 3);
    if (fin.v && !a.look.v) cost.varnish = 1;
    const bag = artTake_(artBag_(getSettings_(), name), cost);
    const look = Object.assign({}, a.look);
    if (col) look.c = col;
    if (fin.v) look.v = 1;
    if (Array.isArray(fin.s)) { const s = fin.s.slice(0, 3).map(x => artInt_(x, 0, 7)); if (s.length) look.s = s; else delete look.s; }
    if (fin.e != null) { const e = String(fin.e).replace(/[<>"'`\\]/g, '').trim().slice(0, 12); if (e) look.e = e; else delete look.e; }
    a.look = cleanArtLook_(a.kind, look);
    if (a.tools.indexOf('finish') === -1) a.tools.push('finish');
    Object.keys(cost).forEach(m => { a.mats[m] = (a.mats[m] || 0) + cost[m]; });
    var bp = fin.blueprint && typeof fin.blueprint === 'object' ? fin.blueprint : null;
    var stars = bp ? artInt_(bp.stars, 0, 3) : 0;
    if (stars > a.stars) a.stars = stars;
    writeArt_(a); artSaveBag_(name, bag);
    var stats = { finish: 1, games: 1 };
    if (fin.e) stats.engraved = 1;
    var res = { item: publicArt_(a), bag: bag }, theme = '🎨 Finish bench · ' + ART_KINDS_[a.kind][3];
    if (bp) { stats.blueprints = 1; if (stars === 3) stats.perfect = 1; }
  } finally { lock.releaseLock(); }
  return artAfter_(name, res, bp, stars, stats, theme);
}
// 🔌 light-up bench: add LEDs to something you made (1 LED + 1 battery)
function artGlow(name, id, opt) {
  checkArtPlayer_(name);
  opt = opt || {};
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const a = artRows_().find(x => x.id === String(id));
    if (!a || a.owners.indexOf(name) === -1) throw new Error('You don\'t have that one.');
    if (a.maker !== name) throw new Error('Only ' + a.maker + ' can change this one.');
    const cost = { led: 1, battery: 1 }, bag = artTake_(artBag_(getSettings_(), name), cost);
    a.look = cleanArtLook_(a.kind, Object.assign({}, a.look, { gl: 1, lc: ART_HEX_.test(String(opt.lc || '')) ? opt.lc : '#FFE45C' }));
    if (a.tools.indexOf('light') === -1) a.tools.push('light');
    Object.keys(cost).forEach(m => { a.mats[m] = (a.mats[m] || 0) + cost[m]; });
    var bp = opt.blueprint && typeof opt.blueprint === 'object' ? opt.blueprint : null, stars = bp ? artInt_(bp.stars, 0, 3) : 0;
    if (stars > a.stars) a.stars = stars;
    writeArt_(a); artSaveBag_(name, bag);
    var stats = { light: 1, glows: 1, games: 1 }; if (bp) { stats.blueprints = 1; if (stars === 3) stats.perfect = 1; }
    var res = { item: publicArt_(a), bag: bag }, theme = '🔌 Light-up bench · ' + ART_KINDS_[a.kind][3];
  } finally { lock.releaseLock(); }
  return artAfter_(name, res, bp, stars, stats, theme);
}
// 🧪 material lab: hit = how well the gauge was stopped (1 green, 0.5 close; 0 = nothing used, try again)
function artLab(name, recipe, hit) {
  checkArtPlayer_(name);
  const R = ART_LAB_[recipe]; if (!R) throw new Error('Unknown recipe.');
  hit = Number(hit) || 0; if (hit <= 0) return { fail: true, bag: artBag_(getSettings_(), name) };
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var bag = artTake_(artBag_(getSettings_(), name), R.in), out = {};
    Object.keys(R.out).forEach(m => { out[m] = hit >= 1 ? R.out[m] : Math.max(1, R.out[m] - 1); });
    artAdd_(bag, out); artSaveBag_(name, bag);
    var made = Object.keys(out).reduce((a, m) => a + out[m], 0);
  } finally { lock.releaseLock(); }
  safeRecordFeats_(name, 'artifactory', { lab: 1, matsMade: made, games: 1 });
  return { bag: bag, got: out };
}
// ♻️ recycle something you made (not shared with others) → about half its materials back
function artRecycle(name, id) {
  checkArtPlayer_(name);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const a = artRows_().find(x => x.id === String(id));
    if (!a || a.maker !== name) throw new Error('Only the maker can recycle it.');
    if (a.owners.some(o => o !== name)) throw new Error('This one is shared with family — it stays!');
    const back = {}; Object.keys(a.mats || {}).forEach((m, i) => { const n = Math.floor((Number(a.mats[m]) || 0) / 2) || (i === 0 ? 1 : 0); if (n && ART_MATS_[m]) back[m] = n; });
    a.deleted = true; writeArt_(Object.assign(a, { deleted: true }));
    const bag = artAdd_(artBag_(getSettings_(), name), back); artSaveBag_(name, bag);
    var res = { bag: bag, got: back, id: a.id };
  } finally { lock.releaseLock(); }
  safeRecordFeats_(name, 'artifactory', { recycled: 1, matsMade: Object.keys(res.got).reduce((s, m) => s + res.got[m], 0) });
  return res;
}
// 🎁 give a thing you made to someone in the family (they become an owner too)
function artGiveItem(name, id, to) {
  checkArtPlayer_(name);
  if (!activePlayers_(listProfilesFull()).some(p => p.Name === to) || to === name) throw new Error('Pick someone in the family.');
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const a = artRows_().find(x => x.id === String(id));
    if (!a || a.owners.indexOf(name) === -1) throw new Error('You don\'t have that one.');
    if (a.owners.indexOf(to) === -1) a.owners.push(to);
    writeArt_(a); var item = publicArt_(a);
  } finally { lock.releaseLock(); }
  safeRecordFeats_(name, 'artifactory', { gifts: 1 });
  return { item: item };
}
function artRename(name, id, title) {
  checkArtPlayer_(name);
  const a = artRows_().find(x => x.id === String(id));
  if (!a || a.maker !== name) throw new Error('Only the maker can rename it.');
  a.name = String(title || '').replace(/[<>"`\\]/g, '').trim().slice(0, 28) || a.name; writeArt_(a);
  return publicArt_(a);
}

/* ---------- 🧺 family shelf + 🙏 requests (counts only) ---------- */
function artShelfPut(name, mat, n) {
  checkArtPlayer_(name); if (!ART_MATS_[mat]) throw new Error('Unknown material.');
  n = artInt_(n, 1, 50);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const st = getSettings_(), bag = artTake_(artBag_(st, name), { [mat]: n }), shelf = artShelfOf_(st);
    shelf.m[mat] = Math.min(ART_BAG_MAX_, (shelf.m[mat] || 0) + n);
    // a share fills open requests for this material first
    let left = n; shelf.req.forEach(r => { if (left && r.mat === mat && r.got < r.n && r.by !== name) { const g = Math.min(left, r.n - r.got); r.got += g; left -= g; } });
    artSaveBag_(name, bag); artSaveShelf_(shelf);
    safeRecordFeats_(name, 'artifactory', { shared: n });
    return { bag: bag, shelf: shelf };
  } finally { lock.releaseLock(); }
}
function artShelfTake(name, mat, n) {
  checkArtPlayer_(name); if (!ART_MATS_[mat]) throw new Error('Unknown material.');
  n = artInt_(n, 1, 10);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const st = getSettings_(), shelf = artShelfOf_(st);
    if ((shelf.m[mat] || 0) < n) throw new Error('The family shelf has only ' + (shelf.m[mat] || 0) + ' ' + ART_MATS_[mat][1].toLowerCase() + '.');
    shelf.m[mat] -= n; if (!shelf.m[mat]) delete shelf.m[mat];
    const bag = artAdd_(artBag_(st, name), { [mat]: n });
    artSaveBag_(name, bag); artSaveShelf_(shelf);
    return { bag: bag, shelf: shelf };
  } finally { lock.releaseLock(); }
}
function artRequest(name, mat, n) {
  checkArtPlayer_(name); if (!ART_MATS_[mat]) throw new Error('Unknown material.');
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const shelf = artShelfOf_(getSettings_());
    if (shelf.req.filter(r => r.by === name && r.got < r.n).length >= 3) throw new Error('You already have 3 open requests.');
    shelf.req.push({ id: 'r' + Date.now().toString(36), by: name, mat: mat, n: artInt_(n, 1, 20), got: 0, at: Date.now() });
    shelf.req = shelf.req.slice(-20); artSaveShelf_(shelf);
    return { shelf: shelf };
  } finally { lock.releaseLock(); }
}
// Give straight to someone's request (from your bag into their bag).
function artGive(name, reqId, n) {
  checkArtPlayer_(name);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const st = getSettings_(), shelf = artShelfOf_(st), r = shelf.req.find(x => x.id === String(reqId));
    if (!r || r.got >= r.n) throw new Error('That request is done already.');
    if (r.by === name) throw new Error('That is your own request 🙂');
    const g = Math.min(artInt_(n, 1, 20), r.n - r.got);
    const bag = artTake_(artBag_(st, name), { [r.mat]: g }), theirs = artAdd_(artBag_(st, r.by), { [r.mat]: g });
    r.got += g;
    artSaveBag_(name, bag); artSaveBag_(r.by, theirs); artSaveShelf_(shelf);
    safeRecordFeats_(name, 'artifactory', { gifts: g });
    return { bag: bag, shelf: shelf };
  } finally { lock.releaseLock(); }
}

/* ---------- 💾 outfits ---------- */
function saveArtOutfits(name, list) {
  checkArtPlayer_(name);
  const players = activePlayers_(listProfilesFull()), owned = itemsFor_(name, players).owned;
  const clean = (Array.isArray(list) ? list : []).slice(0, 6).map((o, i) => {
    if (!o || !o.av) return null;
    const av = cleanAvatar_(o.av, owned); if (!av) return null;
    const cw = artWear_(name, o.av.cw); if (cw) av.cw = cw; else delete av.cw;
    return { n: String(o.n || 'Outfit ' + (i + 1)).replace(/[<>"'`\\]/g, '').trim().slice(0, 14) || 'Outfit ' + (i + 1), av: av };
  });
  while (clean.length && !clean[clean.length - 1]) clean.pop();
  saveSetting_('Outfits_' + name, JSON.stringify(clean));
  return clean;
}

/* ---------- 🧰 Maker shelf (Collection page) ---------- */
function artShelf_(players) {
  const out = {}; players.forEach(p => { out[p.Name] = artsOf_(p.Name).map(publicArt_); });
  return out;
}

/* ================= round 4 (af-4): remix · game drops · Design Show · Dashboard strip ================= */
// ✨ remix any thing you own: a new copy that is yours (costs 1 of its main material), then change it at the finish bench / light-up bench
function artRemix(name, id) {
  checkArtPlayer_(name);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const src = artRows_().find(x => x.id === String(id));
    if (!src || src.owners.indexOf(name) === -1) throw new Error('You can only remix things you have.');
    if (artRows_().filter(a => a.maker === name).length >= ART_PER_PLAYER_) throw new Error('Your maker shelf is full (' + ART_PER_PLAYER_ + ' things) — recycle one first.');
    const main = Object.keys(src.mats || {}).find(m => ART_MATS_[m]) || 'oak', cost = {}; cost[main] = 1;
    const bag = artTake_(artBag_(getSettings_(), name), cost);
    const look = JSON.parse(JSON.stringify(src.look || {}));
    const a = { id: 'a' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), maker: name, station: src.station, kind: src.kind,
      name: ('✨ ' + src.name.replace(/^✨\s*/, '')).slice(0, 28), look: look, mats: cost, tools: (src.tools || []).concat((src.tools || []).indexOf('remix') < 0 ? ['remix'] : []),
      owners: [name], team: [], made: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'), stars: 0, from: src.id, show: false, votes: {} };
    writeArt_(a); artSaveBag_(name, bag);
    var res = { item: publicArt_(a), bag: bag }, orig = src.maker;
  } finally { lock.releaseLock(); }
  res.feats = safeRecordFeats_(name, 'artifactory', { remixes: 1, made: 1 });
  if (orig !== name) safeRecordFeats_(orig, 'artifactory', { remixed: 1 });
  return res;
}
// 🎁 a small material drop on a game's result card (UI.alsoTry calls it) — 1 per result, at most ART_DROP_CAP_ a day
const ART_DROP_CAP_ = 30;
const ART_DROP_POOL_ = ['oak', 'oak', 'bamboo', 'bamboo', 'teak', 'copper', 'copper', 'tin', 'iron', 'iron', 'silver', 'gold', 'granite', 'jade', 'crystal', 'ruby', 'sapphire', 'amethyst', 'clay', 'clay', 'fabric', 'glass', 'filament', 'led', 'battery', 'paint', 'varnish', 'dye', 'flower', 'flower', 'sand'];
function artMarkResult_(name, game) { if (!name || !game || game === 'artifactory') return; try { CacheService.getScriptCache().put('afres:' + name + ':' + game, String(Date.now()), 900); } catch (e) {} }
function artGameDrop(name, game) {
  checkArtPlayer_(name);
  game = String(game || '').replace(/[^a-z0-9-]/g, '').slice(0, 24);
  if (!game || game === 'artifactory') return { got: {}, left: 0 };
  let open = false; try { const c = CacheService.getScriptCache(), k = 'afres:' + name + ':' + game; open = !!c.get(k); if (open) c.remove(k); } catch (e) { open = false; }
  if (!open) return { got: {}, left: -1 };   // no fresh result for this game (a start page, or already dropped)
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const bag = artBag_(getSettings_(), name), day = today_();
    if (bag._dd !== day) { bag._dd = day; bag._dn = 0; }
    if (bag._dn >= ART_DROP_CAP_) return { got: {}, left: 0 };
    const m = ART_DROP_POOL_[Math.floor(Math.random() * ART_DROP_POOL_.length)], got = {}; got[m] = 1;
    artAdd_(bag, got); bag._dn = (bag._dn || 0) + 1; artSaveBag_(name, bag);
    var res = { got: got, icon: ART_MATS_[m][0], mat: ART_MATS_[m][1], left: ART_DROP_CAP_ - bag._dn };
  } finally { lock.releaseLock(); }
  safeRecordFeats_(name, 'artifactory', { drops: 1 });
  return res;
}
// 🧩 pb-r1c Tock's gift: a cleared 🗝️ Boxstery box drops its pile of materials (🪵 wood box = oak · teak · bamboo + 1 brass · 🌱2 🐣2 🔦3 ⚡4 🌋5 💀6 + 1 rare · ⭐⭐⭐ +1).
// Called inside saveLevelResult (it holds the script lock) · the SAME dice as BoxsteryEngine giftOf (xorshift on the box seed) · at most ART_BOX_CAP_ boxes a day · the 1-material drop stays.
const ART_BOX_CAP_ = 10, ART_BOX_N_ = [2, 2, 3, 4, 5, 6], ART_BOX_WOOD_ = ['oak', 'teak', 'bamboo'], ART_BOX_RARE_ = ['ruby', 'gold', 'amethyst'];
const ART_BOX_SEASON_ = { brass: ['copper', 'iron'], marble: ['jade', 'granite'], star: ['crystal', 'sapphire'], glass: ['glass', 'led'] };   // 🧩 pb-r3b (+ 🔮 pb-gl1 Glass Tech) Tock's seasons: +1 seasonal material (= BoxsteryEngine GIFT_SEASON, picked by the seed)
function artBoxGift_(tier, stars, seed, box) { let s = (((seed || 1) * 1597334677) >>> 0) ^ 0x6f1d; s = (s >>> 0) || 1; const R = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const g = {}, n = (ART_BOX_N_[tier] || 2) + (stars >= 3 ? 1 : 0); for (let i = 0; i < n; i++) { const m = ART_BOX_WOOD_[Math.floor(R() * ART_BOX_WOOD_.length)]; g[m] = (g[m] || 0) + 1; }
  g.brass = 1; if (tier >= 5) { const r = ART_BOX_RARE_[Math.floor(R() * ART_BOX_RARE_.length)]; g[r] = (g[r] || 0) + 1; }
  const sm = ART_BOX_SEASON_[box]; if (sm) { const m = sm[(seed >>> 0) % sm.length]; g[m] = (g[m] || 0) + 1; } return g; }
function artBoxLoot_(name, level, extra) {
  const tier = artInt_(level, 0, 5), stars = artInt_(extra && extra.stars, 0, 3), seed = (Math.floor(Number(extra && extra.seed)) || 1) >>> 0;
  const bag = artBag_(getSettings_(), name), day = today_(); if (bag._bd !== day) { bag._bd = day; bag._bn = 0; }
  if (bag._bn >= ART_BOX_CAP_) return { got: {}, left: 0 };
  const box = String((extra && extra.box) || '').slice(0, 16), got = artBoxGift_(tier, stars, seed, box); artAdd_(bag, got); bag._bn = (bag._bn || 0) + 1; artSaveBag_(name, bag);
  return { got: got, left: ART_BOX_CAP_ - bag._bn };
}
// 🎭 Design Show for crafted things (same rules as the 🔨 furniture show: makers enter, the family votes 1-3 ⭐, never your own)
function artShowSet(name, id, on) {
  checkArtPlayer_(name);
  const a = artRows_().find(x => x.id === String(id));
  if (!a || a.maker !== name) throw new Error('Only the maker can enter it in the show.');
  a.show = !!on; writeArt_(a);
  return publicArt_(a);
}
function artVote(voter, id, stars) {
  checkArtPlayer_(voter);
  const n = artInt_(stars, 0, 3);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const a = artRows_().find(x => x.id === String(id));
    if (!a || !a.show) throw new Error('That one is not in the show.');
    if (a.maker === voter) throw new Error('You can\'t vote for your own — ask the family! 😊');
    var first = !a.votes[voter];
    if (n) a.votes[voter] = n; else delete a.votes[voter];
    writeArt_(a); var out = publicArt_(a), total = artVotes_(a);
  } finally { lock.releaseLock(); }
  if (first && n) safeRecordFeats_(voter, 'artifactory', { votes: 1 });
  safeRecordFeats_(out.maker, 'artifactory', { showStars: total });
  return out;
}
function artVotes_(a) { return Object.keys(a.votes || {}).reduce((s, k) => s + (Number(a.votes[k]) || 0), 0); }
function artShowList_(players) { const live = players.map(p => p.Name); return artRows_().filter(a => a.show && live.indexOf(a.maker) !== -1).map(publicArt_); }
// 🎮 the family's crafted things that can be game skins (the Dashboard writes them to localStorage sp_artskins for the pickers on that device)
const ART_SKIN_KINDS_ = ['piece', 'figure', 'trophy', 'board', 'frame', 'stand', 'gem', 'medal', 'badge', 'sign', 'pshape', 'pspin', 'scarf', 'flag', 'cape', 'bag', 'basket', 'hat', 'lantern', 'ball', 'vase', 'bowl', 'robot', 'yoyo', 'petbowl'];
function artSkinList_(players) {
  const live = players.map(p => p.Name), MAT = { oak: '#C08A4E', bamboo: '#CDB45A', teak: '#8A5530', iron: '#7D8590', copper: '#C8743A', tin: '#C3CAD3', bronze: '#B07A32', silver: '#D8DEE6', gold: '#F2C230', granite: '#8E8A86', jade: '#3FAE7A', crystal: '#BFE8FF', ruby: '#D3264A', sapphire: '#2457C9', amethyst: '#8E4FD0', clay: '#C46B42', fabric: '#E86A9A', leather: '#8B5A2B', glass: '#A8E0E8', filament: '#5BC0EB', flower: '#FF8FB1' };
  return artRows_().filter(a => ART_SKIN_KINDS_.indexOf(a.kind) !== -1 && live.indexOf(a.maker) !== -1 && !a.look.br).slice(-80).reverse().map(a => {
    const lk = a.look || {}, col = ART_HEX_.test(lk.c || '') ? lk.c : MAT[lk.m] || MAT[lk.g] || '#C08A4E';
    return { id: a.id, k: a.kind, n: a.name, by: a.maker, m: lk.m || lk.g || '', col: col, c2: ART_HEX_.test(lk.c2 || '') ? lk.c2 : '', look: lk };
  });
}
// 🏠 Dashboard maker strip: a light summary for one player
function getArtStrip(player) {
  const players = activePlayers_(listProfilesFull());
  if (!players.some(p => p.Name === player)) return null;
  const st = getSettings_(), bag = artBag_(st, player), mine = artsOf_(player);
  const total = Object.keys(bag).filter(m => ART_MATS_[m]).reduce((s, m) => s + bag[m], 0);
  return { made: mine.filter(a => a.maker === player).length, total: total, dailyReady: bag._d !== today_(), dropsLeft: ART_DROP_CAP_ - (bag._dd === today_() ? bag._dn || 0 : 0),
    last: mine.slice(-3).reverse().map(a => ({ id: a.id, name: a.name, kind: a.kind, look: a.look })), shelf: Object.keys(artShelfOf_(st).m).length,
    skins: artSkinList_(players), daily: artDailyId_() };
}

/* ================= 📘 Blueprint Book · 📝 stories (bp-1) ================= */
// the blueprint data lives in ArtBlueprints.html (page); the server keeps only best ⭐ per id (Settings ArtBP_<Name>) and the family top 5 per 🏆 challenge (Settings ArtChal)
const ART_BP_ID_ = /^(ch_)?[a-z]{2,10}_\d{1,2}$/;
const ART_DESC_CAP_ = 5;
function artSaveBP_(name, id, stars, score, secs) {
  const st = getSettings_(), bp = jsonSetting_(st, 'ArtBP_' + name, {});
  if (!(bp[id] >= stars)) { bp[id] = stars; saveSetting_('ArtBP_' + name, JSON.stringify(bp)); }
  const out = { bp: bp, label: (id.indexOf('ch_') === 0 ? '🏆 ' : '📘 #') + id.replace(/^ch_/, '').replace(/^[a-z]+_/, '') };
  if (id.indexOf('ch_') === 0 && stars > 0) {
    const ch = jsonSetting_(st, 'ArtChal', {}), list = (ch[id] || []).filter(r => r.n !== name || r.s > score);
    if (!list.some(r => r.n === name)) list.push({ n: name, s: score, t: secs, st: stars });
    ch[id] = list.sort((a, b) => b.s - a.s).slice(0, 5); saveSetting_('ArtChal', JSON.stringify(ch)); out.chal = ch;
  }
  return artBpExtras_(name, id, stars, bp, out);   // 📅 🏅 👪 (bp-4)
}
function artCleanDesc_(d) { return String(d || '').replace(/[<>"`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 200); }
function artWords_(d) { return d ? d.split(' ').filter(w => /[A-Za-z฀-๿0-9]{2,}/.test(w)).length : 0; }
// 10+ words = 1 random material, 25+ = 2 · at most ART_DESC_CAP_ rewards a day (counted in the bag, no log)
function artDescReward_(bag, desc) {
  const w = artWords_(desc), n = w >= 25 ? 2 : w >= 10 ? 1 : 0; if (!n) return {};
  const day = today_(); if (bag._wd !== day) { bag._wd = day; bag._wn = 0; }
  if ((bag._wn || 0) >= ART_DESC_CAP_) return {};
  const got = {}; for (let i = 0; i < n; i++) { const m = ART_DROP_POOL_[Math.floor(Math.random() * ART_DROP_POOL_.length)]; got[m] = (got[m] || 0) + 1; }
  artAdd_(bag, got); bag._wn = (bag._wn || 0) + 1; return got;
}
// 📝 write (or change) the story of something you made later; the reward only comes the first time a story is written
function artDescribe(name, id, desc) {
  checkArtPlayer_(name);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const a = artRows_().find(x => x.id === String(id));
    if (!a || a.maker !== name) throw new Error('Only the maker can write its story.');
    const d = artCleanDesc_(desc), bag = artBag_(getSettings_(), name), got = a.desc ? {} : artDescReward_(bag, d);
    a.desc = d; writeArt_(a); if (Object.keys(got).length) artSaveBag_(name, bag);
    var res = { item: publicArt_(a), bag: bag, descGot: got };
  } finally { lock.releaseLock(); }
  if (Object.keys(res.descGot).length) safeRecordFeats_(name, 'artifactory', { stories: 1 });
  return res;
}

/* ================= 📅 Blueprint of the Day · 🏅 page stamps · 👪 family blueprints (bp-4) ================= */
const ART_BP_PAGES_ = ["cup", "bangle", "pen", "yoyo", "piece", "trophy", "ball", "tbowl", "box", "goblet", "bowl", "vase", "petbowl", "pshape", "pspin", "medal", "key", "charm", "gem", "ring", "necklace", "crown", "tag", "scarf", "cape", "bag", "flag", "basket", "hat", "fcharm", "paint", "board", "frame", "stand", "badge", "robot", "sign", "lantern", "spoon", "whistle", "figure", "owl", "fish", "cat", "boat", "bear", "turtle"];   // = the book's pages in order (ArtBlueprints.html BP.ORDER — the harness checks they match)
const ART_FAM_MAX_ = 20, ART_FAM_ST_ = ['lathe', 'pottery', 'print', 'forge', 'sew', 'nature', 'stone'];
// the same blueprint for the whole family on a day: #1–#9 of any page except 🎨 paint jobs (those need a thing to paint) — the page uses the same picker (bpDailyId)
function artDailyId_(day) {
  day = String(day || today_()); let h = 2166136261;
  for (let i = 0; i < day.length; i++) { h ^= day.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  const pages = ART_BP_PAGES_.filter(k => k !== 'paint');
  return pages[h % pages.length] + '_' + (1 + Math.floor(h / pages.length) % 9);
}
function artYesterday_() { return Utilities.formatDate(new Date(Date.now() - 864e5), Session.getScriptTimeZone(), 'yyyy-MM-dd'); }
function artRandMats_(n) { const got = {}; for (let i = 0; i < n; i++) { const m = ART_DROP_POOL_[Math.floor(Math.random() * ART_DROP_POOL_.length)]; got[m] = (got[m] || 0) + 1; } return got; }
// called by artSaveBP_ after a blueprint gets stars: 📅 daily bonus + streak, 🏅 page stamp + pack, 👪 family credit for the maker
function artBpExtras_(name, id, stars, bp, out) {
  if (!(stars > 0)) return out;
  const st = getSettings_(); let bag = null; const give = got => { bag = bag || artBag_(st, name); artAdd_(bag, got); };
  if (id === artDailyId_()) {
    const d = jsonSetting_(st, 'ArtDaily_' + name, {}), day = today_();
    if (d.d !== day) { d.s = d.d === artYesterday_() ? (d.s || 0) + 1 : 1; d.d = day; d.n = (d.n || 0) + 1; d.best = Math.max(d.best || 0, d.s); saveSetting_('ArtDaily_' + name, JSON.stringify(d));
      const got = artRandMats_(2); give(got); out.daily = { got: got, streak: d.s, best: d.best }; }
  }
  const m = /^([a-z]+)_(\d+)$/.exec(id);
  if (m && m[1] !== 'fam') {
    const kind = m[1]; bp._s = Array.isArray(bp._s) ? bp._s : [];
    let full = true; for (let n = 1; n <= 12; n++) if (!(bp[kind + '_' + n] > 0)) { full = false; break; }
    if (full && bp._s.indexOf(kind) === -1) { bp._s.push(kind); saveSetting_('ArtBP_' + name, JSON.stringify(bp)); const got = artRandMats_(5); give(got); out.stamp = { kind: kind, got: got, pages: bp._s.length }; }
  }
  if (m && m[1] === 'fam') {
    const list = jsonSetting_(st, 'ArtFamBP', []), f = list.find(x => x.id === id);
    if (f && f.maker !== name && !(f.got || {})[name]) { f.got = f.got || {}; f.got[name] = stars; saveSetting_('ArtFamBP', JSON.stringify(list)); out.famMaker = f.maker; out.fam = list; }
  }
  if (bag) { artSaveBag_(name, bag); out.bag = bag; }
  return out;
}
function artFamOk_(a) { const L = a.look || {}; return ART_FAM_ST_.indexOf(a.station) !== -1 && !!(L.p || L.ol || L.fg || L.wv || (a.station === 'stone' && L.cut != null)); }
// 👪 save something you made as a family blueprint (its look becomes the plan others copy)
function artFamSave(name, id, title) {
  checkArtPlayer_(name);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const a = artRows_().find(x => x.id === String(id));
    if (!a || a.maker !== name) throw new Error('Only the maker can share its blueprint.');
    if (!artFamOk_(a)) throw new Error('This one has no shape plan to copy — try a turned, potted, printed, forged, woven or cut thing.');
    const list = jsonSetting_(getSettings_(), 'ArtFamBP', []);
    if (list.some(f => f.src === a.id)) throw new Error('It is already a family blueprint.');
    if (list.filter(f => f.maker === name).length >= ART_FAM_MAX_) throw new Error('You already shared ' + ART_FAM_MAX_ + ' — remove one first.');
    let n = 1; while (list.some(f => f.n === n) && n < 99) n++;
    const f = { id: 'fam_' + n, n: n, maker: name, kind: a.kind, st: a.station, name: String(title || a.name).replace(/[<>"`\\]/g, '').trim().slice(0, 28) || a.name, look: a.look, src: a.id, made: today_(), got: {} };
    list.push(f); saveSetting_('ArtFamBP', JSON.stringify(list));
    var res = { fam: list, added: f.id };
  } finally { lock.releaseLock(); }
  safeRecordFeats_(name, 'artifactory', { bpShared: 1 });
  return res;
}
function artFamRemove(name, famId) {
  checkArtPlayer_(name);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const list = jsonSetting_(getSettings_(), 'ArtFamBP', []), f = list.find(x => x.id === String(famId));
    if (!f || f.maker !== name) throw new Error('Only the maker can remove it.');
    const left = list.filter(x => x !== f); saveSetting_('ArtFamBP', JSON.stringify(left)); return { fam: left };
  } finally { lock.releaseLock(); }
}

/* ================= 🧪 lab upgrade needs · 🧲 quick tests · 🔧 repair + kintsugi (bp-5) ================= */
const ART_BP_NEED_ = {medal_12: 'brass', key_12: 'steel', charm_12: 'brass', badge_12: 'steel', robot_12: 'steel', sign_12: 'steel', lantern_11: 'sglass', lantern_12: 'sglass', scarf_12: 'fdye', cape_12: 'fdye', bag_12: 'fdye', flag_12: 'fdye'};   // Master blueprints that need a 🧪 lab material (= ArtBlueprints.html BP_NEED)
const ART_GIFT5_ = { zinc: 4, carbon: 4, cobalt: 2, alum: 2 };   // bp-5 opening gift: what the new lab recipes need
const ART_TOUGH_ = { wood: 55, metal: 85, stone: 35, clay: 15, glass: 8, fabric: 95, plastic: 45, nature: 40 };
const ART_TESTS_ = {
  drop: { name: 'Drop test', lim: 45, q: 5, broke: 'It cracked when it hit the floor.', ok: 'Bounce! It survived the drop.',
    lesson: 'Brittle things (clay, glass, stone) crack when they land; tough things (metal, wood, cloth) bend or bounce.' },
  bend: { name: 'Bend test', lim: 40, q: 99, broke: 'Snap! It could not bend.', ok: 'It bent a little and sprang back.',
    lesson: 'Flexible materials bend and spring back (that is called elasticity); brittle ones snap instead.' },
  load: { name: 'Load test', lim: 35, q: 4, broke: 'Crunch — too heavy for it.', ok: 'It held the heavy book!',
    lesson: 'Engineers test copies with weight so the real thing is safe — the strongest shapes spread the load.' }
};
const ART_REPAIR_ = { wood: ['🧴', 'Glue + clamp', 'Wood glue soaks into the fibres; the clamp holds the pieces while it dries.'], metal: ['🔥', 'Re-weld', 'Welding melts both sides of the break back into one piece.'],
  stone: ['🧴', 'Stone glue', 'Stone glue is two parts that harden together like new rock.'], clay: ['🏺', 'Kintsugi (gold)', 'Kintsugi is the Japanese art of mending with gold — the crack becomes the most beautiful part.'],
  glass: ['✨', 'Kintsugi (gold)', 'Kintsugi is the Japanese art of mending with gold — the crack becomes the most beautiful part.'], fabric: ['🪡', 'Re-stitch', 'New stitches pull the torn edges back together.'],
  plastic: ['🧴', 'Plastic weld', 'Warm plastic melts back together, just like on the 3D printer.'], nature: ['🧴', 'Glue + wrap', 'Natural things are mended with glue and a tight wrap.'] };
function artGroup_(a) {
  const L = a.look || {}, m = L.m || L.g || Object.keys(a.mats || {})[0] || 'oak';
  if (m === 'clay') return 'clay'; if (m === 'glass' || m === 'sglass') return 'glass'; if (m === 'fabric' || m === 'leather') return 'fabric'; if (m === 'filament') return 'plastic';
  const c = ART_MATS_[m] ? ART_MATS_[m][2] : 'wood'; return ART_TOUGH_[c] != null ? c : 'wood';
}
// 🧲 a quick test (the full Physics Room comes in 🔬 Sciencetory): the same thing always gives the same result — material toughness + how well it was made
function artTest(name, id, test) {
  checkArtPlayer_(name); const T = ART_TESTS_[test]; if (!T) throw new Error('Pick a test.');
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const a = artRows_().find(x => x.id === String(id));
    if (!a || a.owners.indexOf(name) === -1) throw new Error('You can only test your own things.');
    if (a.look.br) throw new Error('It is broken — repair it first.');
    const grp = artGroup_(a), q = artInt_(a.look.q == null ? 80 : a.look.q, 0, 100), score = ART_TOUGH_[grp] + q / T.q, broke = score < T.lim;
    if (broke) { a.look.br = test; writeArt_(a); }
    var res = { item: publicArt_(a), broke: broke, test: test, group: grp, text: broke ? T.broke : T.ok, lesson: T.lesson + (broke ? ' Engineers break test copies on purpose so the real thing is safe — now fix it!' : '') };
  } finally { lock.releaseLock(); }
  safeRecordFeats_(name, 'artifactory', res.broke ? { tests: 1, breaks: 1 } : { tests: 1 });
  return res;
}
// 🔧 repair: uses about ⅓ of what it took to make, gives a 🔧 Repaired mark (+ gold kintsugi seams on clay and glass) and a lesson — broken is never lost
function artRepair(name, id) {
  checkArtPlayer_(name);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const a = artRows_().find(x => x.id === String(id));
    if (!a || a.owners.indexOf(name) === -1) throw new Error('You can only repair your own things.');
    if (!a.look.br) throw new Error('It is not broken.');
    const cost = {}; Object.keys(a.mats || {}).forEach(m => { if (ART_MATS_[m]) cost[m] = Math.max(1, Math.ceil(Number(a.mats[m]) / 3)); });
    const bag = artTake_(artBag_(getSettings_(), name), cost), grp = artGroup_(a), how = ART_REPAIR_[grp] || ART_REPAIR_.wood;
    delete a.look.br; a.look.rp = Math.min(99, (a.look.rp || 0) + 1); if (grp === 'clay' || grp === 'glass') a.look.kg = 1;
    writeArt_(a); artSaveBag_(name, bag);
    var res = { item: publicArt_(a), bag: bag, cost: cost, way: how[0] + ' ' + how[1], lesson: how[2], kintsugi: !!a.look.kg };
  } finally { lock.releaseLock(); }
  safeRecordFeats_(name, 'artifactory', { repairs: 1 });
  return res;
}
// (bp-5+pb-r1c+pb-gl1) END OF ArtifactoryCode.gs

;
/* ===== SciencetoryCode.gs ===== */
/* SciencetoryCode.gs — 🔬 Sciencetory server (sc-1, ⚗️ Chemistry sc-2a, ⚛️ Quantum atom builder sc-2b, 💡 LED · ✨ glow · 🐱 cat sc-2b2, 🧫 Kitchen lab sc-2c, 🔬 Particle sc-2d, 🧪 5 science tests on your things sc-4d). Own file: Code.gs is past 300 KB (same pattern as ArtifactoryCode.gs).
   Plan: Drive "Sciencetory — full plan.md". Shares Artifactory's data: the Artifacts tab (things you made) + the bag (ArtifactoryCode.gs).
   ⚙️ Mechanic tests (SC-1): press · pull · twist · flex · fatigue · hardness · sharpness · drop · friction · balance · spin · float / leak.
   Every test is a pure function of the thing (material + shape + quality) — the same thing always gives the same number, no luck.
   A breakable test can break a thing (look.br → Artifactory's 🔧 repair, bp-5); 🧪 lab samples never belong to anyone and never stay broken.
   Counts, never logs: Settings SciTests_<Name> = {t: {test: {n, best, of}}, runs, right, breaks}. Records: Archive board 'sciencetory'
   (Theme '⚙️ Mechanic · Press'), family records = the best of every player's SciTests. */
const SCI_GAME_ = 'sciencetory';

// material → [mohs, density g/cm³, crush, pull, twist, tough 0-100, flex kind (s spring · b stays bent · x snaps · f floppy), flex deg, fatigue bends, friction μ]
// kid-scale numbers (relative, rounded) — the lessons say which is stronger, never real engineering values
const SCI_MATS_ = {
  oak: [2.5, 0.75, 40, 80, 15, 55, 's', 20, 400, 0.5], bamboo: [2.5, 0.7, 60, 150, 20, 60, 's', 45, 2000, 0.4], teak: [3, 0.65, 50, 90, 18, 55, 's', 18, 500, 0.45],
  iron: [4.5, 7.9, 250, 200, 150, 80, 'b', 4, 3000, 0.6], copper: [3, 8.96, 200, 210, 120, 85, 'b', 3, 800, 0.5], tin: [1.5, 7.3, 30, 15, 10, 60, 'b', 2, 150, 0.55],
  bronze: [3.5, 8.8, 300, 250, 170, 70, 's', 8, 2500, 0.45], silver: [2.5, 10.5, 150, 140, 90, 80, 'b', 3, 900, 0.4], gold: [2.5, 19.3, 120, 120, 80, 85, 'b', 2, 700, 0.35],
  zinc: [2.5, 7.1, 100, 100, 60, 40, 'b', 2, 300, 0.5], brass: [3.5, 8.5, 300, 300, 180, 75, 's', 12, 3000, 0.45], steel: [5.5, 7.85, 400, 450, 250, 90, 's', 30, 10000, 0.5],
  granite: [6, 2.7, 200, 8, 10, 25, 'x', 1, 1, 0.7], jade: [6.5, 3.3, 300, 40, 30, 70, 'x', 2, 50, 0.4], crystal: [7, 2.65, 300, 30, 10, 20, 'x', 1, 1, 0.3],
  ruby: [9, 4.0, 500, 50, 20, 35, 'x', 1, 1, 0.3], sapphire: [9, 4.0, 500, 50, 20, 35, 'x', 1, 1, 0.3], amethyst: [7, 2.65, 300, 30, 10, 20, 'x', 1, 1, 0.3],
  clay: [5, 2.3, 150, 5, 5, 15, 'x', 1, 1, 0.6], glass: [5.5, 2.5, 300, 10, 6, 8, 'x', 1, 1, 0.2], sglass: [5.5, 2.5, 300, 10, 6, 8, 'x', 1, 1, 0.2],
  fabric: [1, 0.3, 1, 40, 3, 95, 'f', 180, 99999, 0.6], leather: [1.5, 0.9, 2, 30, 5, 95, 'f', 180, 99999, 0.6], fdye: [1, 0.3, 1, 40, 3, 95, 'f', 180, 99999, 0.6],
  filament: [2, 1.25, 60, 50, 25, 45, 's', 15, 300, 0.35], resin: [3, 1.2, 80, 40, 20, 25, 'x', 2, 50, 0.3], flower: [1, 0.5, 2, 2, 1, 30, 'f', 90, 99999, 0.5],
  carbon: [1, 0.4, 5, 2, 1, 10, 'x', 1, 1, 0.6]
};
const SCI_MAT_NAME_ = { resin: 'Clear resin', fdye: 'Dyed fabric', sglass: 'Blue glass', filament: 'Plastic (PLA)', carbon: 'Charcoal' };
// 🧪 lab samples — a bar of each material, for anyone (no crafted thing needed); never saved, never broken for good
const SCI_SAMPLES_ = ['oak', 'bamboo', 'copper', 'steel', 'gold', 'granite', 'glass', 'clay', 'filament', 'fabric'];

// kind → [chunk 0.3-1.4 (how much stuff there is), edge 0-1 (sharpness), tip ° (how far it tilts before it falls; 0 = rolls · -1 = can't stand), spin s (0 = not round), opens (1 = a container)]
const SCI_SHAPE_ = {
  cup: [0.9, 0.12, 0, 5, 1], bangle: [0.5, 0.12, -1, 8, 0], pen: [0.4, 0.2, -1, 2, 0], yoyo: [1.0, 0.1, 0, 14, 0], piece: [1.0, 0.15, 0, 6, 0], trophy: [1.2, 0.2, 0, 4, 1],
  ball: [1.4, 0.05, 0, 9, 0], tbowl: [1.1, 0.12, 0, 7, 1], box: [1.2, 0.15, 0, 6, 0], goblet: [0.7, 0.15, 0, 4, 1],
  gem: [1.0, 0.4, 40, 3, 0], ring: [0.4, 0.3, -1, 5, 0], necklace: [0.3, 0.2, -1, 0, 0], crown: [0.5, 0.45, 35, 4, 0], tag: [0.4, 0.35, -1, 0, 0],
  board: [0.7, 0.4, 12, 0, 0], frame: [0.6, 0.35, 15, 0, 0], stand: [1.2, 0.35, 35, 0, 0], badge: [0.5, 0.4, -1, 0, 0], robot: [1.1, 0.35, 25, 0, 0], sign: [0.5, 0.45, 18, 0, 0],
  medal: [0.45, 0.25, -1, 0, 0], key: [0.35, 0.55, -1, 0, 0], charm: [0.45, 0.3, -1, 0, 0],
  bowl: [1.0, 0.12, 0, 7, 1], vase: [1.0, 0.15, 0, 4, 1], petbowl: [1.2, 0.12, 0, 6, 1],
  scarf: [0.3, 0, -1, 0, 0], cape: [0.3, 0, -1, 0, 0], bag: [0.4, 0, 20, 0, 0], flag: [0.3, 0.1, -1, 0, 0], lantern: [0.8, 0.2, 22, 0, 0],
  spoon: [0.45, 0.5, -1, 0, 0], whistle: [0.6, 0.25, 30, 0, 0], figure: [1.1, 0.25, 30, 0, 0],
  owl: [1.1, 0.2, 30, 0, 0], fish: [1.1, 0.2, 24, 0, 0], cat: [1.1, 0.2, 30, 0, 0], boat: [1.1, 0.2, 20, 0, 0], bear: [1.1, 0.2, 32, 0, 0], turtle: [1.1, 0.2, 38, 0, 0],
  pshape: [0.9, 0.3, 30, 0, 0], pspin: [0.9, 0.15, 0, 5, 0], basket: [0.6, 0.1, 35, 0, 1], hat: [0.5, 0.1, 40, 3, 0], fcharm: [0.6, 0.3, -1, 0, 0],
  sample: [1.0, 0.3, 30, 6, 0]   // 🧪 a lab sample = a round test puck
};
const SCI_HW_ = { cup: 1.2, pen: 4, yoyo: 0.6, piece: 2, trophy: 2, ball: 1, tbowl: 0.55, box: 1, goblet: 1.6, bowl: 0.6, vase: 1.6, petbowl: 0.4, pspin: 1.5 };   // height ÷ width of turned things
const SCI_ROLLS_ = { ball: 1, yoyo: 1, bangle: 1, ring: 1 };   // round things roll down a ramp instead of sliding
const SCI_FLOATY_ = { boat: 0.35, box: 0.6 };       // closed / boat-shaped things: air inside makes them float higher

// ⚙️ the 12 Mechanic tests — ch = what each level asks (🌱 → 💀) · bk3 / bk4 = range edges for the Hard+ guesses · br = what Artifactory's 🔧 repair calls the break (bp-5 keys)
const SCI_TESTS_ = {
  press:    { icon: '🏋️', name: 'Press', unit: 'kg', ch: [10, 25, 50, 100, 250, 500], bk3: [50, 300], bk4: [20, 100, 500], br: 'load', q: 'Will it hold {c} kg pressing down?' },
  pull:     { icon: '🪢', name: 'Pull', unit: 'kg', ch: [5, 15, 40, 80, 150, 300], bk3: [50, 200], bk4: [20, 100, 400], br: 'bend', q: 'Will it hold when we pull with {c} kg?' },
  twist:    { icon: '🔄', name: 'Twist', unit: '🖐️', ch: [0.3, 0.6, 1, 2, 4, 8], bk3: [1, 5], bk4: [0.5, 2, 8], br: 'bend', q: 'Will it survive a twist of {c} 🖐️?' },
  flex:     { icon: '🌿', name: 'Flex', unit: '°', ch: [5, 10, 15, 25, 35, 50], bk3: [5, 25], bk4: [2, 10, 30], br: 'bend', q: 'Will it spring back after a {c}° bend?' },
  fatigue:  { icon: '🔁', name: 'Fatigue', unit: 'bends', ch: [10, 25, 50, 100, 250, 1000], bk3: [50, 1000], bk4: [10, 200, 2000], br: 'bend', q: 'Will it last {c} little bends?' },
  hardness: { icon: '💎', name: 'Hardness', unit: 'Mohs', ch: [2.5, 3.5, 5.5, 6.5, 7, 8], bk3: [3, 6], bk4: [2.5, 5, 7], q: 'Will it stay scratch-free from the {t}?' },
  sharp:    { icon: '🔪', name: 'Sharpness', unit: '/10', ch: [1, 2, 3.5, 5, 6.5, 8], bk3: [2, 5], bk4: [1, 3.5, 6.5], q: 'Can its edge cut {t}?' },
  drop:     { icon: '🪂', name: 'Drop', unit: 'm', ch: [0.2, 0.5, 1, 2, 4, 8], bk3: [0.5, 3], bk4: [0.3, 1, 5], br: 'drop', q: 'Will it survive a {c} m drop?' },
  friction: { icon: '🛝', name: 'Friction', unit: '°', ch: [10, 15, 20, 25, 30, 35], bk3: [15, 25], bk4: [12, 20, 30], q: 'Will it stay put on a {c}° ramp?' },
  balance:  { icon: '⚖️', name: 'Balance', unit: '°', ch: [5, 10, 15, 20, 25, 30], bk3: [15, 30], bk4: [10, 20, 35], q: 'Will it stay standing on a {c}° tilt?' },
  spin:     { icon: '🌀', name: 'Spin', unit: 's', ch: [2, 3, 5, 7, 9, 12], bk3: [3, 7], bk4: [2, 5, 9], q: 'Will it spin for {c} seconds?' },
  float:    { icon: '💧', name: 'Float / leak', unit: 'g/cm³', ch: [1, 1, 1, 1, 1, 1], bk3: [1, 3], bk4: [0.5, 1, 3], q: 'Will it float?', leak: { unit: 'min', ch: [1, 2, 5, 10, 30, 60], bk3: [2, 30], bk4: [1, 5, 60], q: 'Will it hold water for {c} min?' } }
};
const SCI_ORDER_ = ['press', 'pull', 'twist', 'flex', 'fatigue', 'hardness', 'sharp', 'drop', 'friction', 'balance', 'spin', 'float'];
// the things the hardness + sharpness tests use, per level (kid-safe: a fingernail, a coin, a nail, a file, a quartz pebble, a topaz)
const SCI_TOOLS_ = { hardness: [['💅', 'fingernail'], ['🪙', 'copper coin'], ['🔩', 'steel nail'], ['🪚', 'steel file'], ['🪨', 'quartz pebble'], ['💠', 'topaz stone']],
  sharp: [['🟤', 'play dough'], ['📄', 'paper'], ['🧵', 'thread'], ['🪢', 'string'], ['🥕', 'a carrot'], ['🪵', 'soft wood']] };
const SCI_MULT_ = [1, 1.25, 1.5, 2, 2.5, 7.5];   // 💀 Hardcore = ×3 of Extreme
const SCI_INF_ = 99999;

/* ---------- 🧪 sc-4d: 5 SCIENCE TESTS ON YOUR THINGS ----------
   Same flow as the 12 strength tests (set → guess → run → test card), the same "no luck" rule, and none of them can break a thing.
   material → [☕ minutes cocoa stays warm in a cup of it, 💡 bulb brightness %, 🧲 paper clips after a magnet rub, 🌈 light through %, ✨ shine %, 🔔 ring seconds, 🔔 pitch ×]
   kid-scale, rounded: metals let heat + electricity through · only iron + steel are magnetic (steel keeps it) · bell metal rings longest. */
const SCI_X_MAT_ = {
  oak: [22, 0, 0, 0, 12, 0.6, 0.5], bamboo: [20, 0, 0, 0, 15, 1.2, 0.7], teak: [22, 0, 0, 0, 15, 0.6, 0.5],
  iron: [7, 30, 3, 0, 40, 3, 1], copper: [6, 95, 0, 0, 70, 2.5, 0.9], tin: [7, 30, 0, 0, 60, 0.8, 0.8], bronze: [7, 25, 0, 0, 60, 6, 1], silver: [5, 100, 0, 0, 95, 3.5, 1],
  gold: [6, 75, 0, 0, 85, 1.5, 0.7], zinc: [7, 40, 0, 0, 50, 1.5, 0.9], brass: [7, 35, 0, 0, 75, 5, 1], steel: [8, 20, 8, 0, 70, 4.5, 1.1],
  granite: [13, 0, 0, 0, 30, 1.5, 1], jade: [14, 0, 0, 20, 35, 2.5, 1.2], crystal: [12, 0, 0, 85, 45, 3, 1.3], ruby: [12, 0, 0, 50, 50, 2.5, 1.4], sapphire: [12, 0, 0, 50, 50, 2.5, 1.4], amethyst: [12, 0, 0, 60, 45, 3, 1.3],
  clay: [15, 0, 0, 0, 10, 0.8, 0.6], glass: [12, 0, 0, 90, 40, 3.5, 1.3], sglass: [12, 0, 0, 70, 40, 3.5, 1.3],
  fabric: [18, 0, 0, 0, 5, 0, 0], leather: [18, 0, 0, 0, 10, 0, 0], fdye: [18, 0, 0, 0, 5, 0, 0], filament: [18, 0, 0, 0, 25, 0.3, 0.7], resin: [16, 0, 0, 80, 40, 0.4, 0.7],
  flower: [18, 0, 0, 0, 5, 0, 0], carbon: [15, 5, 0, 0, 5, 0.5, 0.6]
};
Object.assign(SCI_TESTS_, {
  warm:    { icon: '☕', name: 'Keeps warm', sec: '🔥 Thermo', unit: 'min', ch: [5, 8, 10, 15, 20, 25], bk3: [10, 20], bk4: [8, 15, 25], q: 'Will it keep cocoa warm for {c} minutes?' },
  conduct: { icon: '💡', name: 'Conducts', sec: '⚡ Electro', unit: '%', ch: [1, 1, 20, 40, 70, 90], bk3: [1, 50], bk4: [1, 30, 80], q0: 'Will the bulb light up?', q: 'Will the bulb shine at {c}% or brighter?' },
  magnet:  { icon: '🧲', name: 'Magnetic', sec: '⚡ Electro', unit: 'clips', ch: [1, 1, 2, 4, 6, 8], bk3: [1, 5], bk4: [1, 3, 6], q0: 'Will the magnet stick to it?', q: 'Rub it with a magnet — will it pick up {c} paper clips?' },
  light:   { icon: '🌈', name: 'Clear / shiny', sec: '🌈 Optics', unit: '%', ch: [10, 25, 40, 55, 70, 85], bk3: [30, 70], bk4: [20, 50, 80], q: 'Will {c}% of the torch light reach the meter?' },
  ring:    { icon: '🔔', name: 'Ring tone', sec: '🔊 Acoustics', unit: 's', ch: [0.5, 1, 2, 3, 4, 5], bk3: [1, 3], bk4: [0.8, 2, 4], q: 'Tap it — will it ring for {c} seconds?' }
});
const SCI_STRENGTH_ = SCI_ORDER_.slice();   // the 12 strength tests (🧑‍✈️ Test Pilot)
const SCI_X_ORDER_ = ['warm', 'conduct', 'magnet', 'light', 'ring'];
SCI_X_ORDER_.forEach(k => { if (SCI_ORDER_.indexOf(k) < 0) SCI_ORDER_.push(k); });
const SCI_INT_ = { warm: 1, conduct: 1, magnet: 1, light: 1 };
const SCI_NOTES_ = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
function sciNoFitX_(a, test, F) {
  if (test !== 'warm') return '';
  if (F.kind === 'basket') return 'A basket has gaps — the cocoa pours straight out!';
  if (F.floppy) return 'Soft cloth can’t hold cocoa — try a cup, bowl or goblet.';
  if (!F.S[4] && F.kind !== 'sample') return 'It can’t hold cocoa — try a cup, bowl or goblet.';
  return '';
}
function sciMeasureX_(a, test, lv) {
  const T = SCI_TESTS_[test], F = sciFacts_(a), X = SCI_X_MAT_[F.m] || SCI_X_MAT_.oak, ch = T.ch[lv], L = F.look, ck = Math.min(1.4, F.chunk);
  let v = 0, how = '';
  const x = {};
  if (test === 'warm') {   // ☕ minutes until the cocoa drops below 40 °C (it starts at 70 °C)
    v = Math.round(X[0] * (0.85 + 0.15 * ck) * (F.hollow && F.wall < 1 ? 0.75 : 1));
    how = X[1] >= 20 ? 'metal' : X[0] >= 16 ? 'insul' : 'mid'; if (F.hollow && F.wall < 1) x.thin = 1;
  } else if (test === 'conduct') {   // 💡 bulb brightness with the thing in the gap
    v = X[1]; how = v >= 70 ? 'bright' : v >= 20 ? 'dim' : v > 0 ? 'faint' : 'none';
  } else if (test === 'magnet') {   // 🧲 paper clips it lifts after a magnet rub (steel keeps the magnetism, iron lets it go)
    v = X[2] ? Math.max(1, Math.round(X[2] * (0.7 + 0.3 * ck))) : 0; how = !v ? 'none' : F.m === 'steel' ? 'keep' : 'soft';
  } else if (test === 'light') {   // 🌈 % of a torch beam that reaches the meter — through it (glass, gems) or bounced off it (polished metal)
    const qf = 0.8 + F.q / 500;
    const thr = Math.min(100, Math.round(X[3] * qf));
    const sh = Math.min(100, Math.round(X[4] * qf + (L.v ? 10 : 0) + (F.m === 'clay' && L.c ? 25 : 0) + (F.kind === 'gem' ? (Number(L.cut) || 0) * 5 : 0)));
    x.mode = thr >= sh ? 'through' : 'shine'; x.thr = thr; x.sh = sh; v = Math.max(thr, sh); how = v < 20 ? 'dull' : x.mode;
    if (L.v) x.varnish = 1; if (F.m === 'clay' && L.c) x.glaze = 1;
  } else if (test === 'ring') {   // 🔔 seconds it keeps ringing after a tap + the note it rings (smaller = higher)
    const rep = Number(L.rp) || 0;
    v = F.floppy ? 0 : Math.round(X[5] * (F.S[4] ? 1.4 : 1) * (F.chunk < 0.5 ? 0.8 : 1) * (rep ? 0.5 : 1) * 10) / 10;
    const hz = 440 * (X[6] || 0.6) / Math.sqrt(Math.max(0.3, F.chunk)) * (F.S[4] ? 0.8 : 1), semi = Math.round(12 * Math.log(hz / 261.63) / Math.LN2);
    x.hz = Math.round(261.63 * Math.pow(2, semi / 12)); x.note = SCI_NOTES_[((semi % 12) + 12) % 12] + (4 + Math.floor(semi / 12));
    if (rep) x.rep = 1; if (F.S[4]) x.bowl = 1;
    how = v >= 3 ? 'ring' : v >= 0.5 ? 'short' : 'thud';
  }
  return { v: v, pass: v >= ch, broke: false, how: how, leak: false, x: x };
}

function sciMatOf_(a) {
  const L = a.look || {}, k = a.kind;
  if (k === 'fcharm') return 'resin';
  if (k === 'gem' && SCI_MATS_[L.g]) return L.g;
  const m = L.m || L.g || Object.keys(a.mats || {})[0] || 'oak';
  return SCI_MATS_[m] ? m : 'oak';
}
function sciNum_(v, d) { const f = Math.pow(10, d || 0); return Math.round(v * f) / f; }
// 🔍 everything a test needs about a thing (shape + material + how well it was made)
function sciFacts_(a) {
  const L = a.look || {}, kind = SCI_SHAPE_[a.kind] ? a.kind : 'sample', S = SCI_SHAPE_[kind], m = sciMatOf_(a), P = SCI_MATS_[m];
  const q = L.q == null ? 80 : Math.max(0, Math.min(100, Number(L.q) || 0)), qf = 0.75 + q / 400, rep = Math.pow(0.92, Math.min(5, Number(L.rp) || 0)) * (L.kg ? 1.05 : 1);
  let neck = 1, hollow = false, wall = 20, cgu = 0.5, base = 0.5;
  const p = Array.isArray(L.p) && L.p.length >= 6 ? L.p.map(Number) : null;
  if (p) {
    const mx = Math.max.apply(null, p) || 1; neck = Math.max(0.15, Math.min.apply(null, p.slice(1, p.length - 1).concat([mx])) / mx);
    let w = 0, s = 0; p.forEach((r, i) => { w += r * r; s += r * r * (i + 0.5) / p.length; }); cgu = w ? s / w : 0.5; base = Math.max(p[0], p[1] || 0) / mx;
  }
  if (Array.isArray(L.pi) && L.pi.some(v => v > 0) && p) { hollow = true; wall = 20; L.pi.forEach((v, i) => { if (v > 0) wall = Math.min(wall, (p[Math.min(i, p.length - 1)] || 0) - v); }); }
  let chunk = S[0]; if (kind === 'board' && L.th != null) chunk = 0.3 + Math.max(0, Math.min(20, Number(L.th))) / 20 * 0.8;
  return { kind: kind, m: m, P: P, S: S, q: q, qf: qf, rep: rep, neck: neck, hollow: hollow, wall: wall, cgu: cgu, base: base, chunk: chunk, floppy: P[6] === 'f', look: L };
}
// 🚫 which tests make no sense for a thing (a scarf can't stand up …) → reason text
function sciNoFit_(a, test) {
  const F = sciFacts_(a);
  if (SCI_TESTS_[test] && SCI_TESTS_[test].sec) return sciNoFitX_(a, test, F);   // 🧪 sc-4d
  if (test === 'balance' && F.S[2] < 0) return 'It can’t stand up by itself — try something that stands.';
  if (test === 'balance' && F.floppy) return 'Soft cloth flops over — try something that stands.';
  if (test === 'spin' && (F.floppy || F.S[3] === 0 && ['necklace', 'tag', 'badge', 'medal', 'charm', 'key', 'flag'].indexOf(F.kind) >= 0)) return 'It can’t spin on its own — try something round.';
  return '';
}
function sciOpenContainer_(F) { return !!F.S[4]; }   // cups, bowls, vases … get the 🫗 leak test, everything else the 💧 float test
// 🧮 the measurement — returns {v (number, SCI_INF_ = never fails), pass, broke, how}
function sciMeasure_(a, test, lv) {
  if (SCI_TESTS_[test] && SCI_TESTS_[test].sec) return sciMeasureX_(a, test, lv);   // 🧪 sc-4d
  const T = SCI_TESTS_[test], F = sciFacts_(a), P = F.P, ch = T.ch[lv];
  const strong = F.qf * F.rep;
  let v = 0, how = '', pass = false, broke = false;
  if (test === 'press') {
    v = F.floppy ? SCI_INF_ : P[2] * F.chunk * 2.5 * strong * (F.hollow ? 0.7 : 1);
    pass = v >= ch; broke = !pass; how = F.floppy ? 'squish' : pass ? 'hold' : 'crush';
  } else if (test === 'pull') {
    v = P[3] * F.chunk * 1.5 * strong * (0.4 + 0.6 * F.neck);
    pass = v >= ch; broke = !pass; how = pass ? (F.floppy ? 'stretch' : 'hold') : 'snap';
  } else if (test === 'twist') {
    v = F.floppy ? SCI_INF_ : P[4] * F.chunk * 0.08 * strong * (0.4 + 0.6 * F.neck);
    pass = v >= ch; broke = !pass; how = F.floppy ? 'wring' : pass ? 'hold' : 'snap';
  } else if (test === 'flex') {
    const thin = Math.max(0.5, Math.min(1.6, 1.8 - F.chunk * 0.7));
    if (P[6] === 's') { v = P[7] * thin * strong; pass = v >= ch; broke = ch > v * 1.6; how = pass ? 'spring' : broke ? 'snap' : 'bent'; }
    else if (P[6] === 'b') { v = P[7] * thin; pass = v >= ch; how = pass ? 'spring' : 'bent'; }
    else if (P[6] === 'x') { v = P[7] * thin; pass = v >= ch; broke = !pass; how = pass ? 'spring' : 'snap'; }
    else { v = 0; pass = false; how = 'flop'; }
  } else if (test === 'fatigue') {
    v = F.floppy ? SCI_INF_ : Math.max(1, Math.round(P[8] * strong * (F.chunk < 0.6 ? 1.3 : 1)));
    pass = v >= ch; broke = !pass; how = F.floppy ? 'flop' : pass ? 'hold' : 'crack';
  } else if (test === 'hardness') {
    v = P[0]; pass = v > ch; how = pass ? 'clean' : v === ch ? 'tiny' : 'scratch';
  } else if (test === 'sharp') {
    let e = F.S[1];
    if (F.kind === 'gem') e = 0.6 + (Number(F.look.cut) || 0) * 0.1;
    if (F.kind === 'pshape' && Array.isArray(F.look.ol)) { const o = F.look.ol, mx = Math.max.apply(null, o), mn = Math.min.apply(null, o); e = Math.min(0.6, 0.2 + (mx - mn) / 20 * 0.5); }
    if (F.floppy) e = 0;
    v = Math.min(10, e * Math.min(10, P[0]) * 1.6); pass = v >= ch; how = pass ? 'cut' : 'blunt';
  } else if (test === 'drop') {
    v = F.floppy ? SCI_INF_ : 0.1 * Math.pow(10, P[5] / 40) * strong / (1 + Math.max(0, P[1] - 8) / 20);
    pass = v >= ch; broke = !pass; how = F.floppy ? 'flutter' : pass ? 'bounce' : 'shatter';
  } else if (test === 'friction') {
    if (SCI_ROLLS_[F.kind]) { v = 0; pass = false; how = 'roll'; }
    else { const mu = Math.max(0.08, P[9] - (F.look.v ? 0.15 : 0) - (F.look.c ? 0.05 : 0)); v = Math.atan(mu) * 180 / Math.PI; pass = v > ch; how = pass ? 'grip' : 'slide'; }
  } else if (test === 'balance') {
    let tip = F.S[2];
    if (tip === 0 && SCI_HW_[F.kind] && F.kind !== 'ball') tip = Math.atan(F.base * 0.5 / Math.max(0.15, SCI_HW_[F.kind] * F.cgu)) * 180 / Math.PI;
    v = Math.max(0, tip); pass = v > ch; how = v === 0 ? 'roll' : pass ? 'stand' : 'topple';
  } else if (test === 'spin') {
    const round = F.S[3] > 0 && !F.floppy;
    v = round ? F.S[3] * (0.7 + Math.min(1, P[1] / 9) * 0.6) * F.qf : 1.2;
    pass = v >= ch; how = round ? (pass ? 'spin' : 'slow') : 'wobble';
  } else if (test === 'float') {
    if (sciOpenContainer_(F)) {   // 🫗 leak test: minutes it holds water
      const L = F.look, porous = F.m === 'clay' && !L.c ? 3 : ['oak', 'bamboo', 'teak'].indexOf(F.m) >= 0 && !L.v ? 20 : 0;
      v = F.kind === 'basket' ? 0.1 : F.hollow && F.wall < 1 ? 0.5 : porous || SCI_INF_; const lch = T.leak.ch[lv];
      pass = v >= lch; how = v >= SCI_INF_ ? 'hold' : v <= 0.5 ? 'pour' : 'seep';   // seep = slowly, even when it lasts long enough
      return { v: v, pass: pass, broke: false, how: how, leak: true };
    }
    v = P[1] * (SCI_FLOATY_[F.kind] || 1);   // a boat / a closed box has air inside → it floats higher than the wood alone
    pass = v < 1; how = pass ? 'float' : v < 3 ? 'sink' : 'plop';
  }
  return { v: v, pass: pass, broke: broke, how: how, leak: false };
}
function sciBucket_(v, edges) { let i = 0; while (i < edges.length && v >= edges[i]) i++; return i; }
function sciRound_(test, v) { if (v >= SCI_INF_) return SCI_INF_; return test === 'press' || test === 'pull' || test === 'fatigue' || SCI_INT_[test] ? sciNum_(v, 0) : sciNum_(v, v < 1 ? 2 : 1); }

/* ---------- data ---------- */
function sciStats_(st, name) {
  const s = jsonSetting_(st, 'SciTests_' + name, {}); const t = s.t && typeof s.t === 'object' ? s.t : {};
  const out = { t: {}, runs: artInt_(s.runs, 0, 1e6), right: artInt_(s.right, 0, 1e6), breaks: artInt_(s.breaks, 0, 1e6) };
  SCI_ORDER_.forEach(k => { const r = t[k]; if (r && typeof r === 'object') out.t[k] = { n: artInt_(r.n, 0, 1e6), best: Number(r.best) || 0, of: String(r.of || '').slice(0, 40), low: r.low != null ? Number(r.low) : null }; });
  return out;
}
// 🏆 family records: the best of everyone's SciTests (floating = the LOWEST density floats highest)
function sciFamily_(st, players) {
  const rec = {};
  players.forEach(p => { const s = sciStats_(st, p.Name); SCI_ORDER_.forEach(k => { const r = s.t[k]; if (!r || !r.n) return;
    if (k === 'float') { if (r.low != null && (!rec[k] || r.low < rec[k].v)) rec[k] = { v: r.low, by: p.Name, of: r.of }; return; }
    if (r.best > 0 && (!rec[k] || r.best > rec[k].v)) rec[k] = { v: r.best, by: p.Name, of: r.of }; }); });
  return rec;
}
function sciThingsOf_(name) {
  return artsOf_(name).map(a => { const x = publicArt_(a); x.sci = { m: sciMatOf_(a), no: {} }; SCI_ORDER_.forEach(t => { const r = sciNoFit_(a, t); if (r) x.sci.no[t] = r; }); x.sci.leak = sciOpenContainer_(sciFacts_(a)); x.sci.tip = sciTip_(a); x.sci.g = sciGrams_(a); return x; });   // 🌊 tip sc-4a · 🪐 g sc-4c
}
// 🌊 sc-4a: degrees a thing can tilt before it falls (0 = rolls, -1 = can't stand) — the ⚖️ balance test's maths, for the 🌍 shake table
function sciTip_(a) { try { const F = sciFacts_(a); if (F.floppy) return -1; let tip = F.S[2]; if (tip === 0 && SCI_HW_[F.kind] && F.kind !== 'ball') tip = Math.atan(F.base * 0.5 / Math.max(0.15, SCI_HW_[F.kind] * F.cgu)) * 180 / Math.PI; return Math.round(tip); } catch (e) { return -1; } }
function sciGrams_(a) { try { const F = sciFacts_(a), raw = F.chunk * ((F.P && F.P[1]) || 1) * 100 * (F.S[4] ? 0.45 : F.hollow ? 0.6 : 1); return raw < 300 ? Math.max(6, Math.round(raw / 6) * 6) : Math.round(raw / 30) * 30; } catch (e) { return 0; } }   // 🪐 sc-4c (= page cosNice)
function sciMeta_() {
  const samples = SCI_SAMPLES_.map(m => ({ m: m, name: (SCI_MAT_NAME_[m] || (ART_MATS_[m] ? ART_MATS_[m][1] : m)) + ' sample', icon: ART_MATS_[m] ? ART_MATS_[m][0] : '🧪' }));
  return { tests: SCI_TESTS_, order: SCI_ORDER_, tools: SCI_TOOLS_, samples: samples, mult: SCI_MULT_, inf: SCI_INF_,
    mats: Object.keys(SCI_MATS_).reduce((o, k) => { const P = SCI_MATS_[k]; o[k] = { mohs: P[0], dens: P[1], flex: P[6], tough: P[5], name: SCI_MAT_NAME_[k] || (ART_MATS_[k] ? ART_MATS_[k][1] : k), icon: ART_MATS_[k] ? ART_MATS_[k][0] : '🧪', group: ART_MATS_[k] ? ART_MATS_[k][2] : 'craft' }; return o; }, {}) };
}
/* ---------- ⚗️ CHEMISTRY (sc-2a) ----------
   Element cards = counts in Settings SciElements_<Name> = {e: [atomic numbers found in 🔍 Element hunt / ⚛️ Formula builder], c: [compound ids built]}.
   Crafting unlocks cards too: every material a player crafted with (Artifacts tab, `mats` + look.m / g) → its elements (SCI_MAT_ELEMS_).
   The element + compound data lives in the page include ChemTable.html (built by Test Harness/chemtable-build/build_chem.py). */
const SCI_MAT_ELEMS_ = {
  oak: [6, 1, 8], bamboo: [6, 1, 8], teak: [6, 1, 8], iron: [26], copper: [29], tin: [50], bronze: [29, 50], silver: [47], gold: [79], zinc: [30], brass: [29, 30], steel: [26, 6],
  granite: [14, 8, 13, 19, 11], jade: [11, 13, 14, 8], crystal: [14, 8], ruby: [13, 8, 24], sapphire: [13, 8, 26, 22], amethyst: [14, 8, 26],
  clay: [13, 14, 8, 1], fabric: [6, 1, 8], leather: [6, 1, 17], glass: [14, 8, 11, 20], sglass: [14, 8, 11, 20, 27], filament: [6, 1, 8],
  led: [31, 7], battery: [30, 25, 3], paint: [22, 8, 6, 1], varnish: [6, 1, 8], dye: [6, 1, 7, 8], fdye: [6, 1, 7, 8, 13, 19, 16],
  flower: [6, 1, 8, 7], sand: [14, 8], carbon: [6], cobalt: [27], alum: [19, 13, 16, 8, 1]
};
function sciChemStats_(st, name) {
  const s = jsonSetting_(st, 'SciElements_' + name, {});
  const e = (Array.isArray(s.e) ? s.e : []).map(Number).filter(n => n >= 1 && n <= 118 && Math.floor(n) === n);
  const c = (Array.isArray(s.c) ? s.c : []).map(String).filter(x => /^[a-z0-9]{1,16}$/.test(x));
  const a = (Array.isArray(s.a) ? s.a : []).map(Number).filter(n => n >= 1 && n <= 118 && Math.floor(n) === n);   // ⚛️ atoms you built (sc-2b)
  const p = (Array.isArray(s.p) ? s.p : []).map(String).filter(x => SCI_PARTS_.indexOf(x) >= 0);   // 🔬 particle cards (sc-2d)
  const nb = (Array.isArray(s.nb) ? s.nb : []).map(String).filter(x => /^[a-z]{2,12}\.[a-z0-9]{2,12}$/.test(x)).slice(-400);   // 📒 notebook pages game.kind (sc-5a)
  return { nb: Array.from(new Set(nb)), e: Array.from(new Set(e)).sort((a, b) => a - b), c: Array.from(new Set(c)), a: Array.from(new Set(a)).sort((x, y) => x - y), r: artInt_(s.r, 0, 1e6), q: artInt_(s.q, 0, 1e6), p: Array.from(new Set(p)), pr: artInt_(s.pr, 0, 1e6), th: artInt_(s.th, 0, 1e6), el: artInt_(s.el, 0, 1e6), op: artInt_(s.op, 0, 1e6), ac: artInt_(s.ac, 0, 1e6), ge: artInt_(s.ge, 0, 1e6), bi: artInt_(s.bi, 0, 1e6), co: artInt_(s.co, 0, 1e6), me: artInt_(s.me, 0, 1e6) };   // 🧬 bi sc-4b · 🌌 co sc-4c · ⚙️ me sc-4d2   // 🌍 ge sc-4a   // 🔊 ac sc-3d   // 🌈 op sc-3c   // ⚡ el sc-3b   // 🔥 th sc-3a
}
// elements you met by crafting: every material in every thing you own
function sciCraftElems_(name) {
  const set = {};
  artsOf_(name).forEach(a => { const ms = Object.keys(a.mats || {}); const L = a.look || {}; if (L.m) ms.push(L.m); if (L.g) ms.push(L.g);
    ms.forEach(m => (SCI_MAT_ELEMS_[m] || []).forEach(n => { set[n] = 1; })); });
  return Object.keys(set).map(Number).sort((a, b) => a - b);
}
function sciChemView_(st, name) {
  const s = sciChemStats_(st, name), craft = name ? sciCraftElems_(name) : [], all = {};
  s.e.concat(craft).forEach(n => { all[n] = 1; });
  return { nb: s.nb, e: s.e, c: s.c, a: s.a, p: s.p, craft: craft, all: Object.keys(all).map(Number).sort((a, b) => a - b), rounds: s.r, qrounds: s.q, prounds: s.pr, trounds: s.th, erounds: s.el, orounds: s.op, arounds: s.ac, gerounds: s.ge, birounds: s.bi, corounds: s.co, merounds: s.me, mats: SCI_MAT_ELEMS_ };
}
// 🎨 how many ⚛️ atom looks a player owns (Code.gs ITEM_LINES atomskin; 0 = only Classic)
function sciAtomSkins_(name) { try { return itemsFor_(name, activePlayers_(listProfilesFull())).owned.atomskin || 0; } catch (e) { return 0; } }
const SCI_CHEM_KINDS_ = { hunt: '⚗️ Chemistry · Element hunt', formula: '⚗️ Chemistry · Formula builder', atom: '⚛️ Quantum · Atom builder',
  led: '⚛️ Quantum · LED colours', glow: '⚛️ Quantum · Glow charge-up', cat: '⚛️ Quantum · Cat in the box',   // 💡 ✨ 🐱 sc-2b2
  ph: '⚗️ Chemistry · pH colours', crystal: '⚗️ Chemistry · Crystal garden', dissolve: '⚗️ Chemistry · Dissolving race', mix: '⚗️ Chemistry · Mix or react', rust: '⚗️ Chemistry · Rust lab',   // 🧫 Kitchen lab sc-2c
  quark: '🔬 Particle · Proton builder', collide: '🔬 Particle · Mini collider',   // 🔬 sc-2d
  therm: '🔥 Thermo · Thermometer', melt: '🔥 Thermo · Melt ladder', warm: '🔥 Thermo · Keep it warm', flow: '🔥 Thermo · Heat flows',   // 🔥 sc-3a
  circ: '⚡ Electro · Circuits', cond: '⚡ Electro · Conductor or insulator', mag: '⚡ Electro · Magnetic', emag: '⚡ Electro · Electromagnet',   // ⚡ sc-3b
  prism: '🌈 Optics · Prism rainbow', mixc: '🌈 Optics · Light vs paint', mirror: '🌈 Optics · Mirror maze', lens: '🌈 Optics · Magnifier',   // 🌈 sc-3c
  wave: '🔊 Acoustics · Wave viewer', xylo: '🔊 Acoustics · Xylophone', echo: '🔊 Acoustics · Echo', thunder: '🔊 Acoustics · Thunder counting',   // 🔊 sc-3d
  scratch: '🌍 Geo · Scratch test', rocks: '🌍 Geo · Rock map', compass: '🌍 Geo · Compass', quake: '🌍 Geo · Layers + shake table',   // 🌍 sc-4a
  skel: '🧬 Bio · Skeleton + levers', sense: '🧬 Bio · Eyes + ears', heart: '🧬 Bio · Heartbeat', tube: '🧬 Bio · Hollow tubes',   // 🧬 sc-4b
  weigh: '🌌 Cosmic · Weigh it on other worlds', stars: '🌌 Cosmic · Star map', sundial: '🌌 Cosmic · Sundial', planets: '🌌 Cosmic · Planets + light',   // 🌌 sc-4c
  lift: '⚙️ Mechanic · Lift it!' };   // ⚙️ sc-4d2 (levers + pulleys)
const SCI_T_KINDS_ = { therm: 1, melt: 1, warm: 1, flow: 1 };   // 🔥 sc-3a
const SCI_E_KINDS_ = { circ: 1, cond: 1, mag: 1, emag: 1 };   // ⚡ sc-3b
const SCI_O_KINDS_ = { prism: 1, mixc: 1, mirror: 1, lens: 1 };   // 🌈 sc-3c
const SCI_A_KINDS_ = { wave: 1, xylo: 1, echo: 1, thunder: 1 };   // 🔊 sc-3d
const SCI_G_KINDS_ = { scratch: 1, rocks: 1, compass: 1, quake: 1 };   // 🌍 sc-4a
const SCI_B_KINDS_ = { skel: 1, sense: 1, heart: 1, tube: 1 };   // 🧬 sc-4b
const SCI_C_KINDS_ = { weigh: 1, stars: 1, sundial: 1, planets: 1 };   // 🌌 sc-4c
const SCI_M_KINDS_ = { lift: 1 };   // ⚙️ sc-4d2
const SCI_P_KINDS_ = { quark: 1, collide: 1 };
const SCI_PARTS_ = ['u', 'c', 't', 'd', 's', 'b', 'e', 'mu', 'tau', 've', 'vmu', 'vtau', 'g', 'ph', 'z', 'w', 'h'];   // the 17 Standard-Model cards
const SCI_Q_KINDS_ = { atom: 1, led: 1, glow: 1, cat: 1 };
// one finished ⚗️ / ⚛️ round: (name, level 0-5, kind 'hunt' | 'formula' | 'atom', {found: [atomic numbers], built: [compound ids], atoms: [atomic numbers built], right, total, score, stars, timeSec})
function sciChemSave(name, level, kind, res) {
  checkPlayer_(name);
  if (!SCI_CHEM_KINDS_[kind]) throw new Error('Pick a chemistry game.');
  const lv = Math.max(0, Math.min(5, Math.floor(Number(level)) || 0)); res = res || {};
  const found = (Array.isArray(res.found) ? res.found : []).map(Number).filter(n => n >= 1 && n <= 118 && Math.floor(n) === n).slice(0, 40);
  const built = (Array.isArray(res.built) ? res.built : []).map(String).filter(x => /^[a-z0-9]{1,16}$/.test(x)).slice(0, 20);
  const parts = SCI_P_KINDS_[kind] ? (Array.isArray(res.parts) ? res.parts : []).map(String).filter(x => SCI_PARTS_.indexOf(x) >= 0).slice(0, 17) : [];   // 🔬 sc-2d
  const learn = (Array.isArray(res.learn) ? res.learn : []).map(String).filter(x => /^[a-z]{2,12}\.[a-z0-9]{2,12}$/.test(x) && x.split('.')[0] === kind).slice(0, 20);   // 📒 sc-5a: pages learned this round (game.kind)
  const atoms = kind === 'atom' ? (Array.isArray(res.atoms) ? res.atoms : []).map(Number).filter(n => n >= 1 && n <= 118 && Math.floor(n) === n).slice(0, 20) : [];
  const total = Math.max(1, Math.min(20, Math.floor(Number(res.total)) || 1)), right = Math.max(0, Math.min(total, Math.floor(Number(res.right)) || 0));
  const stars = Math.max(1, Math.min(3, Math.floor(Number(res.stars)) || 1)), score = Math.max(0, Math.min(30000, Math.round(Number(res.score)) || 0));
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  let out;
  try {
    const st = getSettings_(), before = sciChemView_(st, name), S = sciChemStats_(st, name);
    const had = {}; before.all.forEach(n => { had[n] = 1; });
    const newCards = found.filter(n => !had[n]).filter((n, i, a) => a.indexOf(n) === i);
    const newComps = built.filter(x => S.c.indexOf(x) < 0).filter((x, i, a) => a.indexOf(x) === i);
    const newAtoms = atoms.filter(n => S.a.indexOf(n) < 0).filter((n, i, a) => a.indexOf(n) === i);
    const newParts = parts.filter(x => S.p.indexOf(x) < 0).filter((x, i, a) => a.indexOf(x) === i); S.p = S.p.concat(newParts);
    const newNotes = learn.filter(x => S.nb.indexOf(x) < 0).filter((x, i, a) => a.indexOf(x) === i); S.nb = S.nb.concat(newNotes).slice(-400);   // 📒 sc-5a
    S.e = Array.from(new Set(S.e.concat(found, atoms))).sort((a, b) => a - b); S.c = S.c.concat(newComps); S.a = S.a.concat(newAtoms).sort((a, b) => a - b);
    if (SCI_M_KINDS_[kind]) S.me++; else if (SCI_C_KINDS_[kind]) S.co++; else if (SCI_B_KINDS_[kind]) S.bi++; else if (SCI_G_KINDS_[kind]) S.ge++; else if (SCI_A_KINDS_[kind]) S.ac++; else if (SCI_O_KINDS_[kind]) S.op++; else if (SCI_E_KINDS_[kind]) S.el++; else if (SCI_T_KINDS_[kind]) S.th++; else if (SCI_P_KINDS_[kind]) S.pr++; else if (SCI_Q_KINDS_[kind]) S.q++; else S.r++;
    saveSetting_('SciElements_' + name, JSON.stringify(S));
    const extra = atoms.filter(n => !had[n] && newCards.indexOf(n) < 0).filter((n, i, a) => a.indexOf(n) === i); newCards.push.apply(newCards, extra);
    const all = before.all.concat(newCards).sort((a, b) => a - b);
    const stats = SCI_M_KINDS_[kind] ? { machineRounds: 1, elements: all.length } : SCI_C_KINDS_[kind] ? { cosmicRounds: 1, elements: all.length } : SCI_B_KINDS_[kind] ? { bioRounds: 1, elements: all.length } : SCI_G_KINDS_[kind] ? { geoRounds: 1, elements: all.length } : SCI_A_KINDS_[kind] ? { acousticsRounds: 1, elements: all.length } : SCI_O_KINDS_[kind] ? { opticsRounds: 1, elements: all.length } : SCI_E_KINDS_[kind] ? { electroRounds: 1, elements: all.length } : SCI_T_KINDS_[kind] ? { thermoRounds: 1, elements: all.length } : SCI_P_KINDS_[kind] ? { particleRounds: 1, particles: S.p.length } : kind === 'atom' ? { quantumRounds: 1, atoms: S.a.length, elements: all.length } : SCI_Q_KINDS_[kind] ? { quantumRounds: 1, elements: all.length } : { chemRounds: 1, elements: all.length, compounds: S.c.length };
    out = { kind: kind, level: lv, newNotes: newNotes, newCards: newCards, newComps: newComps, newAtoms: newAtoms, newParts: newParts, chem: { nb: S.nb, e: S.e, c: S.c, a: S.a, p: S.p, craft: before.craft, all: all, rounds: S.r, qrounds: S.q, prounds: S.pr, trounds: S.th, erounds: S.el, orounds: S.op, arounds: S.ac, gerounds: S.ge, birounds: S.bi, corounds: S.co, merounds: S.me }, score: score, stars: stars, stats: stats };
  } finally { lock.releaseLock(); }
  try { out.save = saveLevelResult(SCI_GAME_, name, lv, { score: score, stars: stars, cleared: stars >= 2, timeSec: Math.max(0, Math.round(Number(res.timeSec) || 0)),
    theme: SCI_CHEM_KINDS_[kind], stats: out.stats }); }
  catch (e) { out.save = { err: String(e && e.message || e) }; }
  out.atomSkins = sciAtomSkins_(name);   // 🎨 a new look may have unlocked
  return out;
}
// boot: every player's level progress + avatars (getLevelGameData) + this player's things + counts + family records
function getSciencetoryData(player) {
  const out = getLevelGameData(SCI_GAME_, player);
  const players = activePlayers_(listProfilesFull()), st = out.settings || getSettings_();
  const me = player && players.some(p => p.Name === player) ? player : '';
  out.player = me;
  out.things = me ? sciThingsOf_(me) : [];
  out.sci = me ? sciStats_(st, me) : sciStats_({}, '');
  out.fam = sciFamily_(st, players);
  out.meta = sciMeta_();
  out.chem = sciChemView_(st, me);   // ⚗️ element cards + compounds (sc-2a) + ⚛️ atoms (sc-2b)
  out.atomSkins = me ? sciAtomSkins_(me) : 0;   // 🎨 atom looks owned (sc-2b)
  return out;
}
// another player picked on the page → their things + counts
function getSciPlayer(name) {
  checkPlayer_(name); const st = getSettings_(), players = activePlayers_(listProfilesFull());
  return { player: name, things: sciThingsOf_(name), sci: sciStats_(st, name), fam: sciFamily_(st, players), chem: sciChemView_(st, name), atomSkins: sciAtomSkins_(name) };
}
function sciThing_(name, ref) {
  ref = String(ref || '');
  if (/^sample:/.test(ref)) { const m = ref.slice(7); if (SCI_SAMPLES_.indexOf(m) < 0) throw new Error('Pick a lab sample.'); return { id: ref, kind: 'sample', name: (SCI_MAT_NAME_[m] || ART_MATS_[m][1]) + ' sample', look: { k: 'sample', m: m, q: 80 }, mats: {}, owners: [name], sample: true }; }
  const a = artRows_().find(x => x.id === ref);
  if (!a || a.owners.indexOf(name) === -1) throw new Error('You can only test your own things.');
  return a;
}
// 🔬 run one test: (name, thing id | 'sample:<mat>', test, level 0-5, guess ('yes' | 'no' below Hard, a range index from Hard), rig 0-1 (how well it was set in the rig))
function sciRun(name, ref, test, level, guess, rig) {
  checkPlayer_(name);
  const T = SCI_TESTS_[test]; if (!T) throw new Error('Pick a test.');
  const lv = Math.max(0, Math.min(5, Math.floor(Number(level)) || 0)), rg = Math.max(0, Math.min(1, Number(rig) || 0));
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  let res;
  try {
    const a = sciThing_(name, ref);
    if (a.look && a.look.br && !a.sample) throw new Error('It is broken — repair it in Artifactory first.');
    const no = sciNoFit_(a, test); if (no) throw new Error(no);
    const M = sciMeasure_(a, test, lv), val = sciRound_(test, M.v), meta = M.leak ? T.leak : T, ranges = lv >= 4 ? meta.bk4 : lv >= 3 ? meta.bk3 : null;
    const bucket = ranges ? sciBucket_(M.v, ranges) : -1;
    const right = ranges ? Number(guess) === bucket : (String(guess) === 'yes') === M.pass;
    // the thing: a real break sets look.br (Artifactory repairs it); samples only break on screen
    if (M.broke && !a.sample) { a.look.br = T.br || 'load'; a.look.bs = test; writeArt_(a); }
    // counts + records
    const st = getSettings_(), players = activePlayers_(listProfilesFull()), fam0 = sciFamily_(st, players), S = sciStats_(st, name);
    const r = S.t[test] || (S.t[test] = { n: 0, best: 0, of: '', low: null });
    const fin = val < SCI_INF_ && val > 0, before = r.n;
    r.n++; S.runs++; if (right) S.right++; if (M.broke) S.breaks++;
    let mine = false, fam = false;
    if (a.sample) { /* 🧪 samples are the same for everyone — they count, but records are for things YOU made */ }
    else if (test === 'float' && !M.leak) { if (r.low == null || M.v < r.low) { r.low = sciNum_(M.v, 2); r.of = a.name; mine = before > 0; } fam = !fam0.float || M.v < fam0.float.v; }
    else if (fin && val > r.best) { r.best = val; r.of = a.name; mine = before > 0; fam = !fam0[test] || val > fam0[test].v; }
    saveSetting_('SciTests_' + name, JSON.stringify(S));
    const stars = 1 + (rg >= 0.6 ? 1 : 0) + (right ? 1 : 0), score = Math.round((60 + 40 * rg + (right ? 100 : 0) + (fam ? 50 : 0)) * SCI_MULT_[lv]);
    const tool = SCI_TOOLS_[test] ? SCI_TOOLS_[test][lv] : null;
    res = { test: test, level: lv, value: val, inf: val >= SCI_INF_, pass: M.pass, broke: M.broke, how: M.how, leak: M.leak, unit: meta.unit, ch: meta.ch[lv], tool: tool,
      ranges: ranges, bucket: bucket, guess: guess, right: right, x: M.x || null, rig: rg, stars: stars, score: score, m: sciMatOf_(a), kind: a.kind, sample: !!a.sample,
      item: a.sample ? { id: a.id, kind: 'sample', name: a.name, look: a.look } : publicArt_(a), rec: { mine: mine, fam: fam, best: test === 'float' && !M.leak ? r.low : r.best, famPrev: fam0[test] || null },
      kinds: Object.keys(S.t).filter(k => S.t[k].n > 0).length, stats: { tests: 1, right: right ? 1 : 0, breaks: M.broke ? 1 : 0, records: fam ? 1 : 0, testKinds: SCI_STRENGTH_.filter(k => S.t[k] && S.t[k].n > 0).length, allKinds: SCI_ORDER_.filter(k => S.t[k] && S.t[k].n > 0).length, samples: a.sample ? 1 : 0 } };
  } finally { lock.releaseLock(); }
  // the Archive board (Theme = section · test), feats + titles — after the lock (saveLevelResult takes it itself)
  try { res.save = saveLevelResult(SCI_GAME_, name, res.level, { score: res.score, stars: res.stars, cleared: res.stars >= 2, timeSec: 0, theme: (SCI_TESTS_[test].sec || '⚙️ Mechanic') + ' · ' + SCI_TESTS_[test].name, stats: res.stats }); }
  catch (e) { res.save = { err: String(e && e.message || e) }; }
  return res;
}
// (sc-1+sc-2a+sc-2b+sc-2b2+sc-2c+sc-2d+sc-3a+sc-3b+sc-3c+sc-3d+sc-4a+sc-4b+sc-4c+sc-4d+sc-4d2+sc-5a) END OF SciencetoryCode.gs

;
/* ===== TyponsterCode.gs ===== */
// TyponsterCode.gs — 👾 Typonster server side (ty-r3c 📝 Family Texts · ty-r4f 🌟 Daily Postcard, tab Typing Daily · ty-r5a ✍️ Story Desk, tab Stories · ty-r5c 📮 Post to Pip). Own file (pitch §7 📏 born split). Same global scope as Code.gs
// (uses ss_, checkPlayer_, verifyAdminPin, cleanText_, Utilities, LockService).
//  · A family member types a sample text (🇬🇧 / 🇹🇭, ≤ 600 letters, a title + who wrote it) → one row in the tab "Typing Texts".
//    It is on every player's Letter Line at once, as a 📝 station (any open level, the whole text = one letter).
//  · A grown-up (Admin PIN) hides / shows / deletes a text. Hidden = kept, only the grown-up list shows it. Deleted = the row says yes, never shown.
//  · Best per text per player (the Best column, JSON {name: {k: kpm, a: accuracy, s: stars, t: yyyy-MM-dd}}) — a better ⭐ wins, then a better kpm.
const TY_TAB = 'Typing Texts';
const TY_MAX_ = 600, TY_MIN_ = 12, TY_TITLE_ = 40, TY_LIST_ = 60;   // letters (code points) per text · shortest text · title length · texts kept on the line
const TY_HEADERS = [
  ['ID', 'id', 'App id of the text (tx-…), never change'],
  ['Title', 'title', 'The name on the 📝 station card'],
  ['Text', 'text', 'What the player types (one paragraph, ≤ 600 letters)'],
  ['Line', 'line', 'en = 🇬🇧 English line · th = 🇹🇭 Thai line'],
  ['Written by', 'by', 'Who the words are by (a family member, a book …)'],
  ['Added by', 'adder', 'The player who added it (Profiles name)'],
  ['Added', 'added', 'yyyy-MM-dd HH:mm'],
  ['Hidden', 'hidden', 'yes = a grown-up hid it (kept, not on the line)'],
  ['Deleted', 'deleted', 'yes = a grown-up deleted it'],
  ['Best', 'best', 'JSON {player: {k: kpm, a: accuracy %, s: stars, t: date}}'],
];
const TY_COL = { id: 0, title: 1, text: 2, line: 3, by: 4, adder: 5, added: 6, hidden: 7, deleted: 8, best: 9 };
const TY_WIDTH = TY_HEADERS.length;
function tySheet_() {
  let sh = ss_().getSheetByName(TY_TAB);
  if (!sh) {
    sh = ss_().insertSheet(TY_TAB);
    sh.getRange(1, 1, 1, TY_WIDTH).setValues([TY_HEADERS.map(h => h[0] + '\n' + h[1])]);
    styleTypingTextsSheet();
  }
  return sh;
}
// Look of the Typing Texts tab (sheet standard). Safe to re-run from the editor.
function styleTypingTextsSheet() {
  const sh = ss_().getSheetByName(TY_TAB);
  if (!sh) return;
  try {
    const head = sh.getRange(1, 1, 1, TY_WIDTH);
    head.setValues([TY_HEADERS.map(h => '🔒 ' + h[0] + '\n' + h[1])])
      .setBackground('#2F6FB5').setFontColor('#FFFFFF').setFontWeight('bold')
      .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([TY_HEADERS.map(h => h[2])]);
    sh.setRowHeight(1, 46); sh.setFrozenRows(1); sh.setFrozenColumns(2);
    sh.getRange(2, 1, sh.getMaxRows() - 1, TY_WIDTH).setNumberFormat('@').setFontSize(10).setVerticalAlignment('middle').setWrap(false);
    [130, 180, 420, 60, 140, 120, 130, 70, 70, 260].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getRange(2, 1, sh.getMaxRows() - 1, 1).setFontFamily('Roboto Mono').setFontColor('#757575');
    sh.getBandings().forEach(b => b.remove());
    sh.getRange(1, 1, sh.getMaxRows(), TY_WIDTH).applyRowBanding().setHeaderRowColor('#2F6FB5').setFirstRowColor('#FFFFFF').setSecondRowColor('#EEF4FB');
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET)
      .filter(p => String(p.getDescription()).indexOf('🔒 STEAM Playground') === 0).forEach(p => p.remove());
    sh.protect().setDescription('🔒 STEAM Playground — Typing Texts (app managed)').setWarningOnly(true);
  } catch (e) {
    Logger.log('styleTypingTextsSheet: ' + e.message);
  }
}
function tyRows_() {
  const sh = ss_().getSheetByName(TY_TAB), C = TY_COL;
  if (!sh || sh.getLastRow() < 2) return [];
  const j = v => { try { const x = JSON.parse(v || ''); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } };
  return sh.getRange(2, 1, sh.getLastRow() - 1, TY_WIDTH).getValues().map((r, i) => ({
    row: i + 2, id: String(r[C.id]).trim(), title: String(r[C.title]), text: String(r[C.text]), line: String(r[C.line]) === 'th' ? 'th' : 'en', by: String(r[C.by]),
    adder: String(r[C.adder]), added: String(r[C.added]), hidden: String(r[C.hidden]).toLowerCase() === 'yes', deleted: String(r[C.deleted]).toLowerCase() === 'yes', best: j(r[C.best]) }))
    .filter(t => t.id && t.text && !t.deleted);
}
function tyWrite_(t) {
  const sh = tySheet_(), row = [t.id, t.title, t.text, t.line, t.by, t.adder, t.added, t.hidden ? 'yes' : '', t.deleted ? 'yes' : '', JSON.stringify(t.best || {})];
  if (t.row) sh.getRange(t.row, 1, 1, TY_WIDTH).setValues([row]);
  else { const r = sh.getLastRow() + 1; sh.getRange(r, 1, 1, TY_WIDTH).setNumberFormat('@').setValues([row]); t.row = r; }
}
// what a page gets: the text + every player's best (small) — never the sheet row number
function tyPublic_(t) { return { id: t.id, title: t.title, text: t.text, line: t.line, by: t.by, adder: t.adder, added: t.added, hidden: t.hidden, best: t.best || {} }; }
// one paragraph: line breaks + tabs → one space, no control letters, ≤ 600 letters (Thai counts code points, a mark is a letter you type)
function tyCleanText_(v) {
  const s = String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F​-‍﻿]/g, ' ').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();
  return Array.from(s).slice(0, TY_MAX_).join('').trim();
}
// swear words only, whole words (a family text may say "skill", "wine" or "kill the lights" — a grown-up hides anything else)
const TY_RUDE_ = /^(FUCK\w*|SHIT\w*|CUNTS?|BITCH\w*|PORN\w*|SLUTS?|WHORES?|ASSHOLES?|BASTARDS?|NIGG\w*|FAGS?|FAGGOTS?|RETARDS?|TWATS?|WANK\w*)$/;
function tyRude_(s) { return String(s).toUpperCase().split(/[^A-Z]+/).some(w => w && TY_RUDE_.test(w)); }

// 📝 the family's texts for the page. With the grown-up PIN: the hidden ones too (the ⚙️ grown-up list).
function getTyponsterTexts(name, pin) {
  const all = pin != null && pin !== '' && verifyAdminPin(pin);
  if (pin != null && pin !== '' && !all) return { ok: false, pin: false };
  const rows = tyRows_().filter(t => all || !t.hidden);
  return { ok: true, grown: all, texts: rows.slice(-TY_LIST_ * (all ? 3 : 1)).reverse().map(tyPublic_) };
}
// ➕ a family member adds a text. t = {title, text, line: 'en'|'th', by}
function saveTyponsterText(name, t) {
  checkPlayer_(name); t = t || {};
  const text = tyCleanText_(t.text), title = cleanText_(String(t.title || '').replace(/\s+/g, ' '), TY_TITLE_), by = cleanText_(String(t.by || name).replace(/\s+/g, ' '), 40) || name;
  if (Array.from(text).length < TY_MIN_) throw new Error('Type at least ' + TY_MIN_ + ' letters.');
  if (!title) throw new Error('Give your text a title.');
  if (tyRude_(text + ' ' + title + ' ' + by)) throw new Error('Some words are not for the Letter Line — try other words.');
  const thai = (text.match(/[฀-๿]/g) || []).length, latin = (text.match(/[A-Za-z]/g) || []).length;
  const line = t.line === 'th' || t.line === 'en' ? t.line : (thai > latin ? 'th' : 'en');
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const now = new Date(), x = { id: 'tx-' + now.getTime().toString(36) + Math.floor(Math.random() * 1296).toString(36), title: title, text: text, line: line, by: by, adder: name,
      added: Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'), hidden: false, deleted: false, best: {} };
    tyWrite_(x);
    return { ok: true, text: tyPublic_(x) };
  } finally { lock.releaseLock(); }
}
// 🏁 the player's best on one text: a better ⭐ wins, then a faster kpm (accuracy breaks a tie)
function saveTyponsterTextBest(name, id, r) {
  checkPlayer_(name); r = r || {};
  const k = Math.max(0, Math.min(2000, Math.round(Number(r.kpm) || 0))), a = Math.max(0, Math.min(100, Math.round((Number(r.acc) || 0) * 10) / 10)), s = Math.max(0, Math.min(3, Math.floor(Number(r.stars) || 0)));
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const t = tyRows_().find(x => x.id === String(id || ''));
    if (!t) return { ok: false, gone: true };
    const was = t.best[name], better = !was || s > (was.s || 0) || (s === (was.s || 0) && (k > (was.k || 0) || (k === (was.k || 0) && a > (was.a || 0))));
    if (better) { t.best[name] = { k: k, a: a, s: s, t: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd') }; tyWrite_(t); }
    return { ok: true, best: t.best, mine: t.best[name], newBest: better, first: !was };
  } finally { lock.releaseLock(); }
}
// ⚙️ grown-up: hide / show (how = 'hide' | 'show') or delete (how = 'delete') a text. Needs the Admin PIN.
function setTyponsterText(pin, id, how) {
  if (!verifyAdminPin(pin)) return { ok: false, pin: false };
  if (['hide', 'show', 'delete'].indexOf(how) < 0) throw new Error('Bad action.');
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const t = tyRows_().find(x => x.id === String(id || ''));
    if (!t) return { ok: false, gone: true };
    if (how === 'delete') t.deleted = true; else t.hidden = how === 'hide';
    tyWrite_(t);
    return { ok: true, id: t.id, how: how };
  } finally { lock.releaseLock(); }
}

// 🌟 ty-r4f DAILY POSTCARD (plan ty-r4p2 §5) — one message a day for the whole family (seed = date + line, size 📨 Letter, each player picks a level).
//  · The FIRST finished try of the day on a line is the stamp (later tries = practice, never saved here). Tab "Typing Daily": one row per date · line · player.
//  · getTyponsterDaily → today's stamps on that line + every player's 🔥 streak (days in a row with a stamp on any line, ending today or yesterday).
const TYD_TAB = 'Typing Daily';
const TYD_HEADERS = [
  ['Date', 'date', 'yyyy-MM-dd (Script time zone) — the day of the postcard'],
  ['Line', 'line', 'en = 🇬🇧 English · th = 🇹🇭 Thai'],
  ['Player', 'name', 'Profiles name'],
  ['Level', 'lvl', '0 🌱 … 5 💀'],
  ['Keys a min', 'k', 'kpm of the stamp'],
  ['Accuracy', 'a', '% right keys'],
  ['Stars', 's', '0–3'],
  ['Score', 'score', 'score of the stamp (× level)'],
  ['Seconds', 'sec', 'time of the run'],
  ['Stamped', 'at', 'yyyy-MM-dd HH:mm the first try ended'],
];
const TYD_WIDTH = TYD_HEADERS.length;
function tydSheet_() {
  let sh = ss_().getSheetByName(TYD_TAB);
  if (!sh) {
    sh = ss_().insertSheet(TYD_TAB);
    sh.getRange(1, 1, 1, TYD_WIDTH).setValues([TYD_HEADERS.map(h => h[0] + '\n' + h[1])]);
    styleTypingDailySheet();
  }
  return sh;
}
// Look of the Typing Daily tab (sheet standard). Safe to re-run from the editor.
function styleTypingDailySheet() {
  const sh = ss_().getSheetByName(TYD_TAB);
  if (!sh) return;
  try {
    const head = sh.getRange(1, 1, 1, TYD_WIDTH);
    head.setValues([TYD_HEADERS.map(h => '🔒 ' + h[0] + '\n' + h[1])])
      .setBackground('#C98F1E').setFontColor('#FFFFFF').setFontWeight('bold')
      .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([TYD_HEADERS.map(h => h[2])]);
    sh.setRowHeight(1, 46); sh.setFrozenRows(1); sh.setFrozenColumns(3);
    sh.getRange(2, 1, sh.getMaxRows() - 1, TYD_WIDTH).setNumberFormat('@').setFontSize(10).setVerticalAlignment('middle').setWrap(false);
    [100, 50, 120, 50, 80, 80, 50, 70, 70, 130].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getBandings().forEach(b => b.remove());
    sh.getRange(1, 1, sh.getMaxRows(), TYD_WIDTH).applyRowBanding().setHeaderRowColor('#C98F1E').setFirstRowColor('#FFFFFF').setSecondRowColor('#FFF6E0');
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET)
      .filter(p => String(p.getDescription()).indexOf('🔒 STEAM Playground') === 0).forEach(p => p.remove());
    sh.protect().setDescription('🔒 STEAM Playground — Typing Daily (app managed)').setWarningOnly(true);
  } catch (e) {
    Logger.log('styleTypingDailySheet: ' + e.message);
  }
}
function tydDay_(d) { return Utilities.formatDate(d || new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'); }
function tydRows_() {
  const sh = ss_().getSheetByName(TYD_TAB);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, TYD_WIDTH).getValues().map(r => ({ date: String(r[0]).trim().slice(0, 10), line: String(r[1]) === 'th' ? 'th' : 'en', name: String(r[2]),
    lvl: Number(r[3]) || 0, k: Number(r[4]) || 0, a: Number(r[5]) || 0, s: Number(r[6]) || 0, score: Number(r[7]) || 0, sec: Number(r[8]) || 0, at: String(r[9]) })).filter(x => x.date && x.name);
}
// 🔥 days in a row with a stamp (any line), ending today or yesterday (today not played yet keeps yesterday's streak alive)
function tydStreaks_(rows, today) {
  const days = {}, out = {}, prev = s => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };
  rows.forEach(x => { (days[x.name] = days[x.name] || {})[x.date] = 1; });
  Object.keys(days).forEach(n => { let d = days[n][today] ? today : prev(today), c = 0; while (days[n][d]) { c++; d = prev(d); } if (c) out[n] = c; });
  return out;
}
function tydBoard_(rows, name, line, date) {
  const today = rows.filter(x => x.date === date && x.line === line).map(x => ({ name: x.name, lvl: x.lvl, k: x.k, a: x.a, s: x.s, score: x.score, sec: x.sec }))
    .sort((p, q) => q.score - p.score);
  return { ok: true, date: date, line: line, today: today, streak: tydStreaks_(rows, tydDay_()), mine: today.find(x => x.name === name) || null };
}
// 🌟 the board for the page (today, or the date the page is showing)
function getTyponsterDaily(name, line) {
  line = line === 'th' ? 'th' : 'en';
  return tydBoard_(tydRows_(), name, line, tydDay_());
}
// 🏁 the first finished try of the day = the stamp. r = {date, line, lvl, kpm, acc, stars, score, sec}. A second try changes nothing (first: false).
function saveTyponsterDaily(name, r) {
  checkPlayer_(name); r = r || {};
  const line = r.line === 'th' ? 'th' : 'en', today = tydDay_(), yest = tydDay_(new Date(Date.now() - 864e5)), date = r.date === yest ? yest : today;   // a postcard started before midnight still counts for its day
  const n = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || 0));
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const rows = tydRows_(), was = rows.find(x => x.date === date && x.line === line && x.name === name);
    if (!was) {
      const row = [date, line, name, String(Math.floor(n(r.lvl, 0, 5))), String(Math.round(n(r.kpm, 0, 2000))), String(Math.round(n(r.acc, 0, 100) * 10) / 10), String(Math.floor(n(r.stars, 0, 3))),
        String(Math.round(n(r.score, 0, 1e7))), String(Math.round(n(r.sec, 0, 36000) * 10) / 10), Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm')];
      const sh = tydSheet_(), at = sh.getLastRow() + 1; sh.getRange(at, 1, 1, TYD_WIDTH).setNumberFormat('@').setValues([row]);
      rows.push({ date: date, line: line, name: name, lvl: +row[3], k: +row[4], a: +row[5], s: +row[6], score: +row[7], sec: +row[8], at: row[9] });
    }
    return Object.assign(tydBoard_(rows, name, line, date), { first: !was });
  } finally { lock.releaseLock(); }
}

/* ✍️ ty-r5a STORY DESK (plan ty-r5p §7) — the writing van: a kid writes their own story, one Sheet row per chapter (≤ 3 000 letters, ≤ 12 chapters a story).
   A story belongs to its player: a player with a player PIN must give it (once per visit on the page); no PIN = open (younger kids).
   Never on the public site, never in 🏆 Leaders. Rude words never block a save (a story must never be lost) — the row is flagged for the grown-up (Stats.flag).
   r5c adds post / Postmaster reply / read; r5d hide + the shelf. The columns are all here now so the tab never changes shape. */
const TYS_TAB = 'Stories';
const TYS_MAX_ = 3000, TYS_CH_ = 12, TYS_TITLE_ = 60, TYS_STORIES_ = 300;   // letters a chapter · chapters a story · title · stories a player
const TYS_HEADERS = [
  ['ID', 'id', 'App id of the chapter row (story id + c + chapter), never change'],
  ['Story', 'story', 'App id of the story (st-…) — every chapter of one story shares it'],
  ['Chapter', 'chapter', 'Chapter number 1–12'],
  ['Player', 'player', 'Who wrote it (Profiles name) — only they (and the grown-up, once posted) read it'],
  ['Title', 'title', 'The story title'],
  ['Line', 'line', 'en = 🇬🇧 English · th = 🇹🇭 Thai'],
  ['Text', 'text', 'The chapter (≤ 3 000 letters, line breaks kept)'],
  ['Words', 'words', 'Words in this chapter'],
  ['Started', 'started', 'yyyy-MM-dd HH:mm the story began'],
  ['Saved', 'saved', 'yyyy-MM-dd HH:mm this chapter was last saved'],
  ['Posted', 'posted', 'yyyy-MM-dd HH:mm posted to Postmaster Pip (ty-r5c) · empty = a draft, the grown-up never sees it'],
  ['Stamps', 'stamps', 'Pip’s stamps from the grown-up (ty-r5c): idea·order·feel·neat @ the reply time (yyyy-MM-dd HH:mm)'],
  ['Note', 'note', 'The grown-up’s reply note (ty-r5c, ≤ 200 letters)'],
  ['Reply read', 'replyRead', 'yyyy-MM-dd HH:mm the kid opened the reply letter (ty-r5c)'],
  ['Hidden', 'hidden', 'yes = put in the drawer (kept, a grown-up can bring it back)'],
  ['Stats', 'stats', 'JSON desk report {k: keys/min while typing, keys, bk: ⌫ count, rh: rhythm 0–100, sec, flag}'],
];
const TYS_COL = { id: 0, story: 1, chapter: 2, player: 3, title: 4, line: 5, text: 6, words: 7, started: 8, saved: 9, posted: 10, stamps: 11, note: 12, replyRead: 13, hidden: 14, stats: 15 };
const TYS_WIDTH = TYS_HEADERS.length;
function tysSheet_() {
  let sh = ss_().getSheetByName(TYS_TAB);
  if (!sh) {
    sh = ss_().insertSheet(TYS_TAB);
    sh.getRange(1, 1, 1, TYS_WIDTH).setValues([TYS_HEADERS.map(h => h[0] + '\n' + h[1])]);
    styleStoriesSheet();
  }
  return sh;
}
// Look of the Stories tab (sheet standard). Safe to re-run from the editor.
function styleStoriesSheet() {
  const sh = ss_().getSheetByName(TYS_TAB);
  if (!sh) return;
  try {
    const head = sh.getRange(1, 1, 1, TYS_WIDTH);
    head.setValues([TYS_HEADERS.map(h => '🔒 ' + h[0] + '\n' + h[1])])
      .setBackground('#6B4A2B').setFontColor('#FFFFFF').setFontWeight('bold')
      .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
    head.setNotes([TYS_HEADERS.map(h => h[2])]);
    sh.setRowHeight(1, 46); sh.setFrozenRows(1); sh.setFrozenColumns(3);
    sh.getRange(2, 1, sh.getMaxRows() - 1, TYS_WIDTH).setNumberFormat('@').setFontSize(10).setVerticalAlignment('top').setWrap(false);
    [150, 130, 64, 110, 180, 50, 420, 64, 130, 130, 130, 120, 220, 130, 64, 260].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getRange(2, 1, sh.getMaxRows() - 1, 2).setFontFamily('Roboto Mono').setFontColor('#757575');
    sh.getBandings().forEach(b => b.remove());
    sh.getRange(1, 1, sh.getMaxRows(), TYS_WIDTH).applyRowBanding().setHeaderRowColor('#6B4A2B').setFirstRowColor('#FFFFFF').setSecondRowColor('#FBF4EA');
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET)
      .filter(p => String(p.getDescription()).indexOf('🔒 STEAM Playground') === 0).forEach(p => p.remove());
    sh.protect().setDescription('🔒 STEAM Playground — Stories (app managed, private writing)').setWarningOnly(true);
  } catch (e) {
    Logger.log('styleStoriesSheet: ' + e.message);
  }
}
function tysRows_() {
  const sh = ss_().getSheetByName(TYS_TAB), C = TYS_COL;
  if (!sh || sh.getLastRow() < 2) return [];
  const j = v => { try { const x = JSON.parse(v || ''); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } };
  return sh.getRange(2, 1, sh.getLastRow() - 1, TYS_WIDTH).getValues().map((r, i) => ({
    row: i + 2, id: String(r[C.id]).trim(), story: String(r[C.story]).trim(), n: Math.floor(Number(r[C.chapter]) || 0), player: String(r[C.player]), title: String(r[C.title]),
    line: String(r[C.line]) === 'th' ? 'th' : 'en', text: String(r[C.text]), words: Number(r[C.words]) || 0, started: String(r[C.started]), saved: String(r[C.saved]),
    posted: String(r[C.posted]), stamps: String(r[C.stamps]), note: String(r[C.note]), replyRead: String(r[C.replyRead]), hidden: String(r[C.hidden]).toLowerCase() === 'yes', stats: j(r[C.stats]) }))
    .filter(x => x.id && x.story && x.n >= 1);
}
function tysWrite_(x) {
  const sh = tysSheet_(), row = [x.id, x.story, String(x.n), x.player, x.title, x.line, x.text, String(x.words), x.started, x.saved, x.posted || '', x.stamps || '', x.note || '', x.replyRead || '', x.hidden ? 'yes' : '', JSON.stringify(x.stats || {})];
  if (x.row) sh.getRange(x.row, 1, 1, TYS_WIDTH).setValues([row]);
  else { const r = sh.getLastRow() + 1; sh.getRange(r, 1, 1, TYS_WIDTH).setNumberFormat('@').setValues([row]); x.row = r; }
}
// a story keeps its paragraphs: \n stays, other control letters go, ≤ 3 000 letters (code points — a Thai mark is a letter you type)
function tysCleanText_(v) {
  const s = String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/\t/g, ' ').replace(/[\u0000-\u0009\u000B-\u001F\u007F​-‍﻿]/g, '');
  return Array.from(s).slice(0, TYS_MAX_).join('');
}
function tysWords_(s) { s = String(s || ''); const lat = (s.match(/[A-Za-z0-9'’]+/g) || []).length, th = (s.match(/[฀-๿]+/g) || []).join('');
  return lat + (th ? Math.round(Array.from(th).length / 4) : 0); }   // 🇹🇭 Thai has no spaces between words: ≈ 4 letters a word until the 📚 Thai word list (Intl.Segmenter on the page)
// 🔒 the player's own PIN: asked only when the player has one
function tysPin_(name, pin) { checkPlayer_(name); return !hasPlayerPin_(name) || verifyPlayerPin(name, pin); }
function tysNow_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'); }
function tysStats_(v) { v = v || {}; const n = (x, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(x) || 0)));
  return { k: n(v.k, 0, 2000), keys: n(v.keys, 0, 1e6), bk: n(v.bk, 0, 1e6), rh: n(v.rh, 0, 100), sec: n(v.sec, 0, 1e7), neat: n(v.neat, 0, 100), known: n(v.known, 0, 100), fx: n(v.fx, 0, 1e6) }; }   // ty-r5b: + ✏️ neat % · 🔤 known % · pencil fixes
// ✏️ ty-r5b Chirrup's pencil: the 🔤 word book (WordList, site data) — sent only when a desk opens. Code (📲 offline app) or {src, alt} (online) → UI.loadData on the page.
function getTyponsterWords() { return remoteBody_('WordList'); }
function tysPublic_(rows) {
  const by = {};
  const raw = {};
  rows.forEach(x => { const s = by[x.story] || (by[x.story] = { id: x.story, title: x.title, line: x.line, started: x.started, saved: '', chapters: [] });
    (raw[x.story] = raw[x.story] || []).push(x);
    s.chapters.push({ n: x.n, text: x.text, words: x.words, saved: x.saved, stats: tysStats_(x.stats) });
    if (x.saved >= s.saved) { s.saved = x.saved; s.title = x.title; } });
  return Object.keys(by).map(k => Object.assign(by[k], tysPost_(raw[k]))).map(s => { s.chapters.sort((a, b) => a.n - b.n); s.words = s.chapters.reduce((t, c) => t + c.words, 0); return s; })
    .sort((a, b) => (b.saved > a.saved ? 1 : b.saved < a.saved ? -1 : 0));
}
// 📚 my stories (not the ones in the drawer). Wrong / missing PIN on a PIN player → {ok: false, pin: false}, nothing else.
function getTyponsterStories(name, pin) {
  if (!tysPin_(name, pin)) return { ok: false, pin: false };
  return { ok: true, stories: tysPublic_(tysRows_().filter(x => x.player === name && !x.hidden)), max: TYS_MAX_, chapters: TYS_CH_ };
}
// 🖋️ save one chapter. ch = {story, title, line, n, text, started, stats}. Upsert by story + chapter (the story must be the player's own).
function saveTyponsterStory(name, pin, ch) {
  if (!tysPin_(name, pin)) return { ok: false, pin: false };
  ch = ch || {};
  const story = String(ch.story || ''), n = Math.floor(Number(ch.n) || 0);
  if (!/^st-[a-z0-9]{4,24}$/.test(story)) throw new Error('Bad story.');
  if (n < 1 || n > TYS_CH_) throw new Error('A story has 1 to ' + TYS_CH_ + ' chapters.');
  const raw = String(ch.text == null ? '' : ch.text), text = tysCleanText_(raw), cut = Array.from(raw).length > TYS_MAX_;
  const title = cleanText_(String(ch.title || '').replace(/\s+/g, ' '), TYS_TITLE_) || 'My story', line = ch.line === 'th' ? 'th' : 'en';
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const rows = tysRows_(), mine = rows.filter(x => x.story === story);
    if (mine.length && mine[0].player !== name) throw new Error('That story belongs to someone else.');
    if (!mine.length && new Set(rows.filter(x => x.player === name).map(x => x.story)).size >= TYS_STORIES_) throw new Error('Your shelf is full — put an old story in the drawer first.');
    if (n > 1 && !mine.some(x => x.n === n - 1)) throw new Error('Save chapter ' + (n - 1) + ' first.');
    const now = tysNow_(), was = mine.find(x => x.n === n), st = tysStats_(ch.stats);
    if (tyRude_(text + ' ' + title)) st.flag = 1;   // soft: kept, flagged for the grown-up
    const x = was || { id: story + '-c' + n, story: story, n: n, player: name, started: (mine[0] && mine[0].started) || cleanText_(String(ch.started || ''), 16) || now, posted: '', stamps: '', note: '', replyRead: '', hidden: mine.some(m => m.hidden) };
    Object.assign(x, { title: title, line: line, text: text, words: tysWords_(text), saved: now, stats: st });
    tysWrite_(x);
    return { ok: true, story: story, n: n, saved: now, words: x.words, cut: cut };
  } finally { lock.releaseLock(); }
}
/* 📮 ty-r5c POST TO PIP (plan ty-r5p §4 + §7) — the kid seals a story in an envelope and posts it to Postmaster Pip (a grown-up).
   Only posted stories reach the grown-up; drafts stay the kid's own. The grown-up (Admin PIN) opens the 📬 sorting office, picks 1–3 of Pip's
   4 named stamps (💡 idea · 🧭 order · 💗 feel · ✒️ neat) + a short note (≤ 200 letters) → the reply letter comes back to the kid's desk.
   Every chapter row of a story carries the same Posted / Stamps / Note / Reply read. Stamps cell = "idea·feel @yyyy-MM-dd HH:mm" (the reply time
   rides after @) → a story is WAITING while Posted is newer than its reply. Posting again keeps Pip's old stamps on the cover until the new reply. */
const TYS_STAMPS_ = ['idea', 'order', 'feel', 'neat'], TYS_NOTE_ = 200, TYS_OFFICE_ = 80;
function tysStampParse_(v) { const m = String(v || '').match(/^([a-z·]*)\s*@\s*(\d{4}-\d\d-\d\d \d\d:\d\d)$/);
  return m ? { stamps: m[1].split('·').filter(s => TYS_STAMPS_.indexOf(s) >= 0), at: m[2] } : { stamps: [], at: '' }; }
// one story's post state (from its chapter rows)
function tysPost_(rows) { const r = rows.find(x => x.stamps) || rows[0] || {}, s = tysStampParse_(r.stamps), posted = rows.reduce((p, x) => x.posted > p ? x.posted : p, '');
  return { posted: posted, stamps: s.stamps, at: s.at, note: s.at ? r.note : '', replyRead: s.at ? r.replyRead : '', waiting: !!posted && (!s.at || posted > s.at), fresh: !!s.at && !r.replyRead }; }
function tysMine_(name, story) { const rows = tysRows_().filter(x => x.story === String(story || ''));
  if (!rows.length) throw new Error('That story is not on the Sheet yet.'); if (rows[0].player !== name) throw new Error('That story belongs to someone else.'); return rows; }
// 📮 post the whole story (every chapter) to Pip. The page saves every chapter first.
function postTyponsterStory(name, pin, story) {
  if (!tysPin_(name, pin)) return { ok: false, pin: false };
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const rows = tysMine_(name, story);
    if (rows.some(x => x.hidden)) throw new Error('That story is in the drawer.');
    if (!rows.some(x => x.words > 0)) throw new Error('Write a few words first.');
    const was = tysPost_(rows), now = tysNow_();
    rows.forEach(x => { x.posted = now; tysWrite_(x); });
    return { ok: true, story: String(story), posted: now, again: !!was.posted, words: rows.reduce((t, x) => t + x.words, 0) };
  } finally { lock.releaseLock(); }
}
// 📬 the sorting office (grown-up): every posted story, one pigeon-hole per player, newest first. Text + desk report, never the drafts.
function getTyponsterPost(adminPin) {
  if (adminPin == null || adminPin === '' || !verifyAdminPin(adminPin)) return { ok: false, pin: false };
  const by = {}, ALL = tysRows_();
  ALL.filter(x => x.posted && !x.hidden).forEach(x => (by[x.story] = by[x.story] || []).push(x));
  const stories = Object.keys(by).map(k => { const rows = by[k].sort((a, b) => a.n - b.n), p = tysPost_(rows), st = rows.map(x => tysStats_(x.stats));
    const keys = st.reduce((t, s) => t + s.keys, 0), last = rows.reduce((a, x) => (x.saved > a.saved ? x : a), rows[0]);
    return { id: k, player: rows[0].player, title: last.title, line: rows[0].line, started: rows[0].started, posted: p.posted, stamps: p.stamps, at: p.at, note: p.note, replyRead: p.replyRead, waiting: p.waiting,
      words: rows.reduce((t, x) => t + x.words, 0), flag: rows.some(x => x.stats && x.stats.flag) ? 1 : 0,
      report: { k: Math.max(...st.map(s => s.k)), keys: keys, bk: keys ? Math.round(st.reduce((t, s) => t + s.bk, 0) * 100 / keys) : 0, neat: Math.round(st.reduce((t, s) => t + s.neat, 0) / st.length), known: Math.round(st.reduce((t, s) => t + s.known, 0) / st.length) },
      chapters: rows.map(x => ({ n: x.n, text: x.text, words: x.words })) }; })
    .sort((a, b) => (a.waiting !== b.waiting ? (a.waiting ? -1 : 1) : (b.posted > a.posted ? 1 : b.posted < a.posted ? -1 : 0))).slice(0, TYS_OFFICE_);
  return { ok: true, stories: stories, stampIds: TYS_STAMPS_, noteMax: TYS_NOTE_, drawer: tysDrawer_(ALL) };   // 🗄️ ty-r5d
}
// 📬 the grown-up's reply: 1–3 of the 4 stamps + a note (≤ 200 letters). A new reply replaces the old one and is unread again.
function replyTyponsterStory(adminPin, story, stamps, note) {
  if (adminPin == null || adminPin === '' || !verifyAdminPin(adminPin)) return { ok: false, pin: false };
  const s = TYS_STAMPS_.filter(k => (stamps || []).indexOf(k) >= 0);
  if (s.length < 1 || s.length > 3) throw new Error('Pick 1 to 3 of Pip’s stamps.');
  const n = cleanText_(String(note || '').replace(/\s+/g, ' '), TYS_NOTE_);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const rows = tysRows_().filter(x => x.story === String(story || ''));
    if (!rows.length || !rows.some(x => x.posted)) throw new Error('That story was not posted.');
    const now = tysNow_();
    rows.forEach(x => { x.stamps = s.join('·') + ' @' + now; x.note = n; x.replyRead = ''; tysWrite_(x); });
    return { ok: true, story: String(story), stamps: s, note: n, at: now, player: rows[0].player };
  } finally { lock.releaseLock(); }
}
// 📮 the kid opens the reply letter. first = the first time this reply was opened (the page counts the 🏅 repliesGot feat only then).
function readTyponsterReply(name, pin, story) {
  if (!tysPin_(name, pin)) return { ok: false, pin: false };
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const rows = tysMine_(name, story), p = tysPost_(rows);
    if (!p.at) return { ok: true, first: false, none: true };
    if (p.replyRead) return { ok: true, first: false, read: p.replyRead };
    const now = tysNow_(); rows.forEach(x => { x.replyRead = now; tysWrite_(x); });
    return { ok: true, first: true, read: now };
  } finally { lock.releaseLock(); }
}
// 📮 the flag on the Story Desk card (menu): how many reply letters wait for this player. No PIN, no text — only a number.
function getTyponsterReplyFlag(name) {
  checkPlayer_(name); const by = {};
  tysRows_().filter(x => x.player === name && !x.hidden).forEach(x => (by[x.story] = by[x.story] || []).push(x));
  return { ok: true, replies: Object.keys(by).filter(k => tysPost_(by[k]).fresh).length };
}
/* 📚 ty-r5d MY STORIES (plan ty-r5p §5 + §7): 🗑️ the kid puts a story in the DRAWER (Hidden = yes on every chapter row: kept, off the shelf, out of
   the sorting office) · a grown-up (Admin PIN) sees the drawer in the 📬 office (titles + word counts only, never the text) and brings a story back. */
// 🗄️ the kid's drawer. A story that never reached the Sheet → {ok, none} (the device copy is hidden on its own).
function hideTyponsterStory(name, pin, story) {
  if (!tysPin_(name, pin)) return { ok: false, pin: false };
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const rows = tysRows_().filter(x => x.story === String(story || ''));
    if (!rows.length) return { ok: true, story: String(story || ''), none: true };
    if (rows[0].player !== name) throw new Error('That story belongs to someone else.');
    rows.forEach(x => { if (!x.hidden) { x.hidden = true; tysWrite_(x); } });
    return { ok: true, story: String(story), hidden: true };
  } finally { lock.releaseLock(); }
}
// 🗄️ the grown-up's list of drawer stories (no text: a drawer story stays private)
function tysDrawer_(rows) {
  const by = {};
  rows.filter(x => x.hidden).forEach(x => (by[x.story] = by[x.story] || []).push(x));
  return Object.keys(by).map(k => { const R = by[k], last = R.reduce((a, x) => (x.saved > a.saved ? x : a), R[0]);
    return { id: k, player: R[0].player, title: last.title, line: R[0].line, words: R.reduce((t, x) => t + x.words, 0), chapters: R.length, saved: last.saved }; })
    .sort((a, b) => (b.saved > a.saved ? 1 : b.saved < a.saved ? -1 : 0)).slice(0, TYS_OFFICE_);
}
// ↩️ a grown-up brings a story back to the kid's shelf
function unhideTyponsterStory(adminPin, story) {
  if (adminPin == null || adminPin === '' || !verifyAdminPin(adminPin)) return { ok: false, pin: false };
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const rows = tysRows_().filter(x => x.story === String(story || ''));
    if (!rows.length) throw new Error('That story is not on the Sheet.');
    rows.forEach(x => { if (x.hidden) { x.hidden = false; tysWrite_(x); } });
    return { ok: true, story: String(story), player: rows[0].player, title: rows[0].title };
  } finally { lock.releaseLock(); }
}

;
/* ===== NumbrewCode.gs ===== */
// NumbrewCode.gs — 🧪 Numbrew 24 server side (nb-r1, 2026-12-23): the family wall and Today's special. Same global scope as Code.gs
// (uses scoreRows_, featRows_, today_, cwDayBefore_). Nothing is stored here: everything is read from the Scores and Feats rows the game already saves.
//  · Today's special = one order a day for the whole family (the SERVER's day). The page saves a "☕ Today’s special <day>" Scores row
//    (cleared: false, so it never unlocks a level). The first one of each player today = a handprint on the wall.
//  · Tracks = how many mocktail stops each player has painted on the 3 menu boards (Feats trav0 · trav1 · trav2, kind max).
const NUMBREW_DAILY_ = '☕ Today’s special';
// numbrewData_(players) → {today, fam [{name, sec, score, lvl}] (first finished order each, in the order they came), runs {name: days in a row ending today or yesterday},
//                          brews (all orders the family ever served), trav {name: [easy, house, secret]}}
function numbrewData_(players) {
  const day = today_(), out = { today: day, fam: [], runs: {}, brews: 0, trav: {} }, seen = {}, days = {};
  const on = {}; (players || []).forEach(p => { on[p.Name] = 1; });
  scoreRows_().forEach(r => {
    if (r.game !== 'numbrew' || !on[r.name] || String(r.theme).indexOf(NUMBREW_DAILY_) !== 0 || !(r.stars > 0)) return;
    const m = String(r.theme).match(/(\d{4}-\d{2}-\d{2})/); if (!m) return;
    (days[r.name] = days[r.name] || {})[m[1]] = 1;
    if (m[1] === day && !seen[r.name]) { seen[r.name] = 1; out.fam.push({ name: r.name, sec: Math.round(r.timeSec), score: r.score, lvl: r.level }); }
  });
  Object.keys(days).forEach(n => {
    let d = days[n][day] ? day : cwDayBefore_(day), run = 0;
    while (days[n][d] && run < 400) { run++; d = cwDayBefore_(d); }
    if (run) out.runs[n] = run;
  });
  featRows_().forEach(r => {
    if (r.game !== 'numbrew') return;
    if (r.stat === 'brews') out.brews += r.value;
    const m = r.stat.match(/^trav([0-2])$/); if (m) (out.trav[r.name] = out.trav[r.name] || [0, 0, 0])[Number(m[1])] = r.value;
  });
  return out;
}
// (nb-r1) END OF NumbrewCode.gs

;
/* ===== PultrickCode.gs ===== */
// PultrickCode.gs — 🪝 Pultrick server side (pul-r2, 2026-12-23): the family results of today's job. Same global scope as Code.gs
// (uses scoreRows_, today_, cwDayBefore_). Nothing is stored here: everything is read from the Scores rows the game already saves.
//  · Today's job = one work order a day for the whole family (the SERVER's day; the page makes it from the date, PultrickMore.html).
//    The page saves a "🌟 Daily rig <day> · <load>" Scores row (cleared: false, so it never unlocks a level). The best score of each player counts.
const PULTRICK_DAILY_ = '🌟 Daily rig';
// pultrickData_(players) → {today, fam [{name, score}] best first, runs {name: days in a row ending today or yesterday}}
function pultrickData_(players) {
  const day = today_(), out = { today: day, fam: [], runs: {} }, best = {}, days = {}, on = {};
  (players || []).forEach(p => { on[p.Name] = 1; });
  scoreRows_().forEach(r => {
    if (r.game !== 'pultrick' || !on[r.name] || String(r.theme).indexOf(PULTRICK_DAILY_) !== 0 || !(r.stars > 0)) return;
    const m = String(r.theme).match(/(\d{4}-\d{2}-\d{2})/); if (!m) return;
    (days[r.name] = days[r.name] || {})[m[1]] = 1;
    if (m[1] === day) best[r.name] = Math.max(best[r.name] || 0, Number(r.score) || 0);
  });
  out.fam = Object.keys(best).map(n => ({ name: n, score: best[n] })).sort((a, b) => b.score - a.score);
  Object.keys(days).forEach(n => {
    let d = days[n][day] ? day : cwDayBefore_(day), run = 0;
    while (days[n][d] && run < 400) { run++; d = cwDayBefore_(d); }
    if (run) out.runs[n] = run;
  });
  return out;
}
// 🏆 pul-r10: the family Craft board = one saved rig of every player, the one they hung up themselves (file slot 2 of saveGameFile: data {rigs, gone, show}).
// → [{p player, id, n name, kg, w wheels, h home, b board}]. Everything is checked again here: other devices draw it.
function pultrickCraftBoard() {
  const all = getSettings_(), out = [], num = (v, lo, hi) => { v = Number(v); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; };
  const wheel = s => s && /^(S|M|L|XL)$/.test(String(s.size)) ? { size: String(s.size), x: num(s.x, -4, 8) } : null;
  const size = v => /^(S|M|L|XL)$/.test(String(v)) ? String(v) : null;
  activePlayers_(listProfilesFull()).forEach(p => {
    try {
      const f = JSON.parse(all['Save_pultrick_' + p.Name + '_2'] || 'null'), d = f && f.data, r = d && d.show && (d.rigs || []).filter(x => x && x.id === d.show)[0];
      if (!r || !r.b || !(Number(r.kg) > 0)) return;
      const b = r.b, beam = (b.beam || []).slice(0, 6).map(wheel), load = (b.load || []).slice(0, 6).map(wheel);
      const thread = (b.thread || []).slice(0, 12).map(String).filter(k => /^[bl][0-5]$/.test(k) && (k[0] === 'b' ? beam : load)[Number(k[1])]);
      const diff = Array.isArray(b.diff) && b.diff.length === 3 && b.diff.every(size) ? b.diff.map(String) : null;
      out.push({ p: p.Name, id: Number(r.id) || 0, n: String(r.n || '').slice(0, 18), kg: Math.floor(num(r.kg, 1, 9000)), w: Math.round(num(r.w, 1, 20)), h: num(r.h, 1, 6),
        b: { beam: beam, load: load, winch: b.winch === 'S' || b.winch === 'L' ? b.winch : null, cw: !!b.cw, diff: diff, two: (b.two || []).slice(0, 2).map(size), thread: thread, dir: b.dir === 'up' ? 'up' : 'down' } });
    } catch (e) { console.error('craft board ' + p.Name + ': ' + e.message); }
  });
  return out.sort((a, b) => b.kg - a.kg);
}
// (pul-r2+pul-r10) END OF PultrickCode.gs

;
/* ===== GlobearthCode.gs ===== */
// GlobearthCode.gs — 🌋 Globearth server side (ge-r12, 2026-12-24): the family line of the 🌟 Daily place. Same global scope as Code.gs
// (uses scoreRows_, today_, cwDayBefore_, activePlayers_, listProfilesFull). Nothing is stored here: everything is read from the Scores rows the game already saves.
//  · The daily = ONE mystery place a day for the whole family (the SERVER's day; the page picks the place from the date, GlobearthEngine.daily).
//    The page saves one "🌟 Daily place <day> · <flags | x>" Scores row (cleared: false, so it never unlocks a level; x = not found, the place was shown).
const GLOBEARTH_DAILY_ = '🌟 Daily place';
// globearthDaily_(players) → {today, fam [{name, n flags used, 0 = not found}] (first try of today, fewest flags first), runs {name: days in a row ending today or yesterday}, on {name: 1 = played today}}
function globearthDaily_(players) {
  const day = today_(), out = { today: day, fam: [], runs: {}, on: {} }, days = {}, known = {}, first = {};
  (players || []).forEach(p => { known[p.Name] = 1; });
  scoreRows_().forEach(r => {
    if (r.game !== 'globearth' || !known[r.name] || String(r.theme).indexOf(GLOBEARTH_DAILY_) !== 0) return;
    const m = String(r.theme).match(/(\d{4}-\d{2}-\d{2}) · ([1-5]|x)/); if (!m || m[1] > day) return;
    (days[r.name] = days[r.name] || {})[m[1]] = 1;
    if (m[1] === day && (!first[r.name] || String(r.date) < first[r.name].at)) first[r.name] = { at: String(r.date), n: Number(m[2]) || 0 };
  });
  out.fam = Object.keys(first).map(n => ({ name: n, n: first[n].n })).sort((a, b) => (a.n || 9) - (b.n || 9));
  Object.keys(days).forEach(n => {
    let d = days[n][day] ? day : cwDayBefore_(day), run = 0;
    while (days[n][d] && run < 400) { run++; d = cwDayBefore_(d); }
    if (run) out.runs[n] = run;
    if (days[n][day]) out.on[n] = 1;
  });
  return out;
}
// 🏠 ge-r14 the Dashboard line: null while Globearth is still hidden (Soon), so opening the game is the only switch
function safeGlobeDaily_(players) { try { const g = BUILT_IN_GAMES.find(x => x.GameID === 'globearth'); return g && g.Status !== 'Soon' ? globearthDaily_(players) : null; } catch (e) { return null; } }
function globearthDaily() { return globearthDaily_(activePlayers_(listProfilesFull())); }
// 📮 ge-land1: WisDeck's country file for the name tags on a place card (names, hello words, animals; never a copy of them here)
function getGlobearthLands() { return remoteBody_('WisWorld'); }
// (ge-r12+ge-r14+ge-land1) END OF GlobearthCode.gs

;
/* ===== Events.gs ===== */
// Events.gs — 🎪 STEAM Events (🧱 Baseline chat, B5, plan "Events — full plan.md" = project claude/events-plan.md).
// ONE family calendar: 🎉 special days · 🔤 STEAM weeks · 🤝 family goal · 🏆 Weekend Cup. BUILT by Test Harness/events/build_events.py —
// edit days.js / server.js there, never this file. The 📅 block below is byte-for-byte the same as in EventKit.html.
// 📅 EVENT DAYS START (🧱 b5a — built from Test Harness/events/days.js by build_events.py into Events.gs + EventKit.html; edit THERE, never here)
// ONE calendar for the whole app (plan "Events — full plan.md" §3–§4): 🎉 special days + 🔤 STEAM weeks. Pure JS — runs on the server (V8),
// in the browser and in node tests. Dates are local calendar days; a caller passes a Date (server: script time zone, tests: a fixed date).
var EVENT_TABLES = {   // lunar / moon days, checked against 2+ outside calendars (b5a, 2026-11-21)
  lunarny: {2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11', 2033: '01-31', 2034: '02-19', 2035: '02-08'},
  dragonboat: {2026: '06-19', 2027: '06-09', 2028: '05-28', 2029: '06-16', 2030: '06-05', 2031: '06-24', 2032: '06-12', 2033: '06-01', 2034: '06-20', 2035: '06-10'},
  midautumn: {2026: '09-25', 2027: '09-15', 2028: '10-03', 2029: '09-22', 2030: '09-12', 2031: '10-01', 2032: '09-19', 2033: '09-08', 2034: '09-27', 2035: '09-16'},
  loykrathong: {2025: '11-05', 2026: '11-24', 2027: '11-13', 2028: '11-01', 2029: '11-20', 2030: '11-09', 2031: '10-30', 2032: '11-17', 2033: '11-06', 2034: '11-25', 2035: '11-15'}
};
// rule: md (fixed 'MM-DD', + 'to' for a range) · nth (n-th weekday of a month) · table (EVENT_TABLES, ± 'span' days)
// art = which Welcome Show sky / front layer dresses the day (null = the scene of the day) · flag = th | tw | steam | '' · goal = the day goal
var EVENT_DAYS = [
  {id: 'newyear', icon: '🎆', md: '12-31', to: '01-01', art: 'newyear', flag: '', en: 'Happy New Year! 🎆', th: 'สวัสดีปีใหม่! 🎆',
    feel: ['A fresh start: pick ONE thing you want to get better at this year — tiny steps count.', 'เริ่มต้นใหม่: เลือกหนึ่งอย่างที่อยากเก่งขึ้นปีนี้ ก้าวเล็ก ๆ ก็นับนะ'],
    fact: 'Thailand counts down at midnight with fireworks over the Chao Phraya river.',
    factTh: 'คืนข้ามปี คนไทยนับถอยหลังพร้อมพลุเหนือแม่น้ำเจ้าพระยา'},
  {id: 'childrenth', icon: '🧒', nth: {month: 1, dow: 6, n: 2}, art: null, flag: 'th', en: 'Happy Children\'s Day! 🧒', th: 'สุขสันต์วันเด็ก! 🧒',
    feel: ['You matter! What is one thing you are proud of today?', 'หนูสำคัญนะ! วันนี้ภูมิใจเรื่องอะไรบ้าง?'],
    fact: 'Thailand\'s Children\'s Day is the second Saturday of January.',
    factTh: 'วันเด็กไทยตรงกับวันเสาร์ที่สองของเดือนมกราคม'},
  {id: 'lunarny', icon: '🧧', table: 'lunarny', span: 1, art: 'newyear', flag: 'tw', en: 'Happy Lunar New Year! 🧧', th: 'สุขสันต์วันตรุษจีน! 🧧', zh: '新年快樂！🧧',
    feel: ['Say sorry for one thing that went wrong, then start fresh — a hug is lucky too.', 'ขอโทษเรื่องที่พลาดไป แล้วเริ่มต้นใหม่ — กอดกันก็โชคดีนะ'],
    fact: 'Red envelopes (hongbao) carry wishes for a happy, healthy year.',
    factTh: 'อั่งเปาซองแดงส่งคำอวยพรให้มีความสุขและแข็งแรงตลอดปี'},
  {id: 'piday', small: true, icon: '🥧', md: '03-14', art: null, flag: 'steam', en: 'Happy Pi Day! 🥧', th: 'สุขสันต์วันพาย! 🥧',
    feel: ['Stuck on a hard sum? Take a big breath, then try a new way.', 'เจอโจทย์ยาก? หายใจลึก ๆ แล้วลองวิธีใหม่'],
    fact: 'π ≈ 3.14 — every circle\'s way round is a bit more than 3 times its width.',
    factTh: 'π ≈ 3.14 — เส้นรอบวงของวงกลมยาวกว่าความกว้างของมัน 3 เท่านิดหน่อย'},
  {id: 'childrentw', icon: '🧒', md: '04-04', art: null, flag: 'tw', en: 'Happy Children\'s Day! 🧒', th: 'สุขสันต์วันเด็กไต้หวัน! 🧒', zh: '兒童節快樂！🧒',
    feel: ['Tell someone what made you smile today.', 'เล่าให้ใครสักคนฟังว่าวันนี้อะไรทำให้ยิ้ม'],
    fact: 'Taiwan celebrates Children\'s Day on 4 April.',
    factTh: 'ไต้หวันฉลองวันเด็กในวันที่ 4 เมษายน'},
  {id: 'songkran', icon: '💦', md: '04-13', to: '04-15', art: 'songkran', flag: 'th', en: 'Happy Songkran! 💦', th: 'สุขสันต์วันสงกรานต์! 💦',
    feel: ['Pour water gently on an elder\'s hands and say thank you.', 'รดน้ำดำหัวผู้ใหญ่ แล้วบอกขอบคุณนะ'],
    fact: 'Songkran is the Thai New Year — water washes the old year away.',
    factTh: 'สงกรานต์คือปีใหม่ไทย — น้ำช่วยล้างสิ่งเก่า ๆ ของปีที่ผ่านมา'},
  {id: 'earthday', small: true, icon: '🌍', md: '04-22', art: null, flag: 'steam', en: 'Happy Earth Day! 🌍', th: 'สุขสันต์วันคุ้มครองโลก! 🌍',
    feel: ['Worried about the planet? That feeling is OK — one kind act helps.', 'กังวลเรื่องโลกก็ไม่เป็นไรนะ — ทำดีหนึ่งอย่างก็ช่วยได้'],
    fact: 'Trees breathe in the air we breathe out.',
    factTh: 'ต้นไม้หายใจเอาอากาศที่เราหายใจออกเข้าไป'},
  {id: 'dragonboat', icon: '🐉', table: 'dragonboat', span: 0, art: null, flag: 'tw', en: 'Happy Dragon Boat Festival! 🐉', th: 'สุขสันต์เทศกาลไหว้บ๊ะจ่าง! 🐉', zh: '端午節快樂！🐉',
    feel: ['A boat goes fast when everyone paddles together — help a teammate today.', 'เรือแล่นเร็วเมื่อทุกคนพายพร้อมกัน — วันนี้ช่วยเพื่อนสักคนนะ'],
    fact: 'Families eat zongzi — sticky rice wrapped in leaves.',
    factTh: 'ครอบครัวกินบ๊ะจ่าง — ข้าวเหนียวห่อด้วยใบไผ่'},
  {id: 'moonday', small: true, icon: '🌙', md: '07-20', art: null, flag: 'steam', en: 'Happy Moon Day! 🌙', th: 'สุขสันต์วันมนุษย์เหยียบดวงจันทร์! 🌙',
    feel: ['Big dreams can feel scary — brave means trying anyway.', 'ความฝันใหญ่ ๆ อาจน่ากลัว — กล้าหาญคือการลองทำต่อไป'],
    fact: 'People first walked on the Moon on 20 July 1969.',
    factTh: 'มนุษย์เดินบนดวงจันทร์ครั้งแรกเมื่อ 20 กรกฎาคม 1969'},
  {id: 'mothersth', icon: '💙', md: '08-12', art: null, flag: 'th', en: 'Happy Mother\'s Day! 💙', th: 'สุขสันต์วันแม่! 💙',
    feel: ['Give mum a hug and tell her one thing you love about her.', 'กอดแม่ แล้วบอกแม่ว่ารักอะไรในตัวแม่'],
    fact: 'Thai Mother\'s Day flowers are white jasmine.',
    factTh: 'ดอกไม้วันแม่ของไทยคือดอกมะลิสีขาว'},
  {id: 'midautumn', icon: '🥮', table: 'midautumn', span: 0, art: 'loykrathong', flag: 'tw', en: 'Happy Mid-Autumn Festival! 🥮', th: 'สุขสันต์เทศกาลไหว้พระจันทร์! 🥮', zh: '中秋節快樂！🥮',
    feel: ['Missing someone far away? Look at the moon — they can see it too.', 'คิดถึงใครที่อยู่ไกล? มองพระจันทร์สิ — เขาก็เห็นดวงเดียวกัน'],
    fact: 'Mooncakes are round like the full moon — round means together.',
    factTh: 'ขนมไหว้พระจันทร์กลมเหมือนพระจันทร์เต็มดวง — กลมหมายถึงได้อยู่พร้อมหน้ากัน'},
  {id: 'spaceweek', small: true, icon: '🚀', md: '10-04', to: '10-10', art: null, flag: 'steam', en: 'Happy World Space Week! 🚀', th: 'สัปดาห์อวกาศโลก! 🚀',
    feel: ['Curious about the stars? Asking questions is how every scientist starts.', 'สงสัยเรื่องดวงดาว? นักวิทยาศาสตร์ทุกคนเริ่มจากการตั้งคำถาม'],
    fact: 'The first satellite, Sputnik, went up on 4 October 1957.',
    factTh: 'ดาวเทียมดวงแรกชื่อสปุตนิก ขึ้นสู่อวกาศเมื่อ 4 ตุลาคม 1957'},
  {id: 'halloween', icon: '🎃', md: '10-31', art: 'halloween', flag: '', en: 'Happy Halloween! 🎃', th: 'สุขสันต์วันฮาโลวีน! 🎃',
    feel: ['Feeling a bit scared is OK — be brave together and hold a hand.', 'กลัวนิดหน่อยก็ไม่เป็นไร — จับมือกันแล้วกล้าไปด้วยกัน'],
    fact: 'The first jack-o\'-lanterns were carved from turnips.',
    factTh: 'ตะเกียงฟักทองยุคแรกแกะสลักจากหัวผักกาดเทอร์นิป'},
  {id: 'scienceday', small: true, icon: '🔬', md: '11-10', art: null, flag: 'steam', en: 'Happy World Science Day! 🔬', th: 'สุขสันต์วันวิทยาศาสตร์โลก! 🔬',
    feel: ['A mistake is an experiment — what did you find out?', 'ทำพลาดก็คือการทดลอง — ได้เรียนรู้อะไรบ้าง?'],
    fact: 'Scientists test an idea many times before they trust it.',
    factTh: 'นักวิทยาศาสตร์ทดลองความคิดหลายครั้งก่อนจะเชื่อ'},
  {id: 'loykrathong', icon: '🪷', table: 'loykrathong', span: 1, art: 'loykrathong', flag: 'th', en: 'Happy Loy Krathong! 🪷', th: 'สุขสันต์วันลอยกระทง! 🪷',
    feel: ['Float a worry away: think of one thing that made you sad or cross — let the river take it, then say thank you to the water.', 'ลอยความกังวลไปกับสายน้ำ: นึกถึงเรื่องที่ทำให้เศร้าหรือโกรธ แล้วปล่อยให้แม่น้ำพาไป ขอบคุณแม่น้ำด้วยนะ'],
    fact: 'Krathongs are made from banana leaves, flowers and a candle.',
    factTh: 'กระทงทำจากใบตอง ดอกไม้ และเทียน'},
  {id: 'christmas', icon: '🎄', md: '12-24', to: '12-25', art: 'christmas', flag: '', en: 'Merry Christmas! 🎄', th: 'สุขสันต์วันคริสต์มาส! 🎄',
    feel: ['The best gift is kindness — share something today.', 'ของขวัญที่ดีที่สุดคือความใจดี — วันนี้แบ่งปันอะไรสักอย่างนะ'],
    fact: 'Some Christmas trees are lit with thousands of tiny lights.',
    factTh: 'ต้นคริสต์มาสบางต้นประดับไฟดวงเล็ก ๆ นับพันดวง'}
];
var EVENT_DAY_GOAL = {k: 'games', n: 3, en: 'Play 3 different games', th: 'เล่น 3 เกมไม่ซ้ำกัน'};   // every day (Loy Krathong: 3 krathongs = 3 games)
var EVENT_APP_BDAY = '09-01';   // 🎮 STEAM Playground's birthday (Settings AppBirthday 'MM-DD' wins; ❓ Aowu P9 — first app files ≈ 2026-09-01)
// 🔤 STEAM weeks: Monday → Sunday, letters loop S · T · E · A · M · 🎮 (P) from EVENT_WEEK_EPOCH (= Mon 2025-12-22, so the week of 2026-11-23 is S);
// the featured game turns each time the letter comes back. ids = the Scores-row game ids that count · k: plays (every row) | clears (rows with ⭐)
var EVENT_WEEK_EPOCH = [2025, 12, 22];
var EVENT_LETTERS = {
  S: {icon: '🔬', en: 'Science week', th: 'สัปดาห์วิทยาศาสตร์'}, T: {icon: '🤖', en: 'Tech week', th: 'สัปดาห์เทคโนโลยี'},
  E: {icon: '⚙️', en: 'Engineering week', th: 'สัปดาห์วิศวกรรม'}, A: {icon: '🎨', en: 'Art + words week', th: 'สัปดาห์ศิลปะและคำ'},
  M: {icon: '➗', en: 'Math week', th: 'สัปดาห์คณิตศาสตร์'}, P: {icon: '🎮', en: 'Free-play week', th: 'สัปดาห์เล่นอิสระ'}
};
var EVENT_WEEKS = {
  S: [{game: 'sciencetory', ids: ['sciencetory'], k: 'plays', n: 15, en: 'Run 15 science tests together', th: 'ทดลองวิทยาศาสตร์ด้วยกัน 15 ครั้ง'},
      {game: 'pokadif', ids: ['pokadif', 'pokadif-arcade', 'pokadif-case'], k: 'clears', n: 15, en: 'Solve 15 Pokadif cases together', th: 'ไขคดี Pokadif ด้วยกัน 15 คดี'},
      {game: 'eyes-brain', ids: ['eyes-brain'], k: 'plays', n: 30, en: 'Play 30 Eyes Brain Riot rounds together', th: 'เล่น Eyes Brain Riot ด้วยกัน 30 รอบ'},
      {game: 'geoscout', ids: ['geoscout'], k: 'clears', n: 25, en: 'Finish 25 GeoScout levels together', th: 'ผ่าน GeoScout ด้วยกัน 25 ด่าน'}],
  T: [{game: 'robot-adventure', ids: ['robot-adventure'], k: 'clears', n: 20, en: 'Finish 20 Code the Robot levels together', th: 'ผ่าน Code the Robot ด้วยกัน 20 ด่าน'},
      {game: 'maze', ids: ['maze'], k: 'clears', n: 30, en: 'Find 30 maze exits together', th: 'หาทางออกเขาวงกตด้วยกัน 30 ครั้ง'},
      {game: 'turbo', ids: ['turbo'], k: 'clears', n: 25, en: 'Finish 25 Turbo Trail races together', th: 'แข่ง Turbo Trail จบด้วยกัน 25 รอบ'},
      {game: 'pinball', ids: ['pinball'], k: 'plays', n: 20, en: 'Play 20 Pinball games together', th: 'เล่นพินบอลด้วยกัน 20 เกม'}],
  E: [{game: 'stacking-sim', ids: ['stacking-sim'], k: 'clears', n: 20, en: 'Finish 20 Stack It! levels together', th: 'ผ่าน Stack It! ด้วยกัน 20 ด่าน'},
      {game: 'tdstories', ids: ['td-draprincess', 'td-farmer', 'td-coral', 'td-night'], k: 'clears', n: 10, en: 'Win 10 TD-Stories chapters together', th: 'ชนะ TD-Stories ด้วยกัน 10 บท'},
      {game: 'artifactory', ids: ['artifactory'], k: 'plays', n: 15, en: 'Make 15 Artifactory things together', th: 'สร้างของใน Artifactory ด้วยกัน 15 ชิ้น'},
      {game: 'avatarealm', ids: ['avatarealm'], k: 'clears', n: 8, en: 'Win 8 AvataRealm battles together', th: 'ชนะ AvataRealm ด้วยกัน 8 ครั้ง'}],
  A: [{game: 'beat-corner', ids: ['beat-corner', 'beat-piano', 'beat-drums'], k: 'clears', n: 20, en: 'Play 20 BeatCorner songs together', th: 'เล่นเพลง BeatCorner ด้วยกัน 20 เพลง'},
      {game: 'word-board', ids: ['word-board'], k: 'clears', n: 25, en: 'Finish 25 Lettercraft levels together', th: 'ผ่าน Lettercraft ด้วยกัน 25 ด่าน'},
      {game: 'georead', ids: ['georead'], k: 'clears', n: 15, en: 'Finish 15 GeoRead levels together', th: 'ผ่าน GeoRead ด้วยกัน 15 ด่าน'},
      {game: 'memory', ids: ['memory'], k: 'clears', n: 20, en: 'Finish 20 Memories Match boards together', th: 'จับคู่ Memories Match ด้วยกัน 20 กระดาน'}],
  M: [{game: 'math-quest', ids: ['math-quest'], k: 'clears', n: 30, en: 'Pass 30 Math Quest levels together', th: 'ผ่าน Math Quest ด้วยกัน 30 ด่าน'},
      {game: 'number-board', ids: ['number-board'], k: 'clears', n: 20, en: 'Finish 20 Algebros boards together', th: 'ผ่าน Algebros ด้วยกัน 20 กระดาน'},
      {game: 'number-grid', ids: ['number-grid'], k: 'clears', n: 20, en: 'Finish 20 Digitinct puzzles together', th: 'ผ่าน Digitinct ด้วยกัน 20 ข้อ'},
      {game: 'double-up', ids: ['double-up'], k: 'plays', n: 15, en: 'Play 15 Double Up boards together', th: 'เล่น Double Up ด้วยกัน 15 กระดาน'},
      {game: 'polyplot', ids: ['polyplot'], k: 'clears', n: 12, en: 'Win 12 Polyplot games together', th: 'ชนะ Polyplot ด้วยกัน 12 เกม'}],
  P: [{game: 'sla-brall', ids: ['sla-brall'], k: 'clears', n: 15, en: 'Win 15 SlaBrall matches together', th: 'ชนะ SlaBrall ด้วยกัน 15 แมตช์'},
      {game: 'pyraspike', ids: ['pyraspike'], k: 'clears', n: 12, en: 'Win 12 PyraDive matches together', th: 'ชนะ PyraDive ด้วยกัน 12 แมตช์'},
      {game: 'blasoff', ids: ['blasoff'], k: 'clears', n: 12, en: 'Win 12 BlasOff matches together', th: 'ชนะ BlasOff ด้วยกัน 12 แมตช์'},
      {game: 'brawl-buddies', ids: ['brawl-buddies', 'brawenture'], k: 'clears', n: 15, en: 'Win 15 Brawl Buddies fights together', th: 'ชนะ Brawl Buddies ด้วยกัน 15 ครั้ง'},
      {game: 'soul-bopper', ids: ['soul-bopper'], k: 'clears', n: 12, en: 'Win 12 Soul Bopper games together', th: 'ชนะ Soul Bopper ด้วยกัน 12 เกม'},
      {game: 'snakeast', ids: ['snakeast', 'snakigate', 'snakastle'], k: 'clears', n: 15, en: 'Win 15 Snakize games together', th: 'ชนะ Snakize ด้วยกัน 15 เกม'},
      {game: 'hopper', ids: ['hopper'], k: 'plays', n: 20, en: 'Play 20 Dodgy Hopper runs together', th: 'เล่น Dodgy Hopper ด้วยกัน 20 รอบ'}]
};
function evPad_(n){ return (n < 10 ? '0' : '') + n; }
function evMd_(d){ return evPad_(d.getMonth() + 1) + '-' + evPad_(d.getDate()); }
function evYmd_(d){ return d.getFullYear() + '-' + evMd_(d); }
function evDayNum_(d){ return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
function evDate_(y, m, d){ return new Date(y, m - 1, d, 12); }   // noon: never slides over midnight
function evAdd_(d, n){ return evDate_(d.getFullYear(), d.getMonth() + 1, d.getDate() + n); }
function evOn_(d, mmdd, span){   // d within ±span days of mmdd (this year, last year or next year — windows that cross New Year)
  if(!mmdd) return null;
  var a = mmdd.split('-').map(Number), here = evDayNum_(d);
  for(var y = d.getFullYear() - 1; y <= d.getFullYear() + 1; y++){ var c = evDate_(y, a[0], a[1]); if(Math.abs(evDayNum_(c) - here) <= span) return {from: evAdd_(c, -span), to: evAdd_(c, span)}; }
  return null;
}
function evRange_(d, from, to){   // 'MM-DD' → 'MM-DD' (may cross New Year)
  var here = evDayNum_(d), a = from.split('-').map(Number), b = to.split('-').map(Number);
  for(var y = d.getFullYear() - 1; y <= d.getFullYear(); y++){
    var s = evDate_(y, a[0], a[1]), e = evDate_(b[0] < a[0] ? y + 1 : y, b[0], b[1]);
    if(here >= evDayNum_(s) && here <= evDayNum_(e)) return {from: s, to: e};
  }
  return null;
}
function evNth_(d, r){   // n-th weekday (0 Sun … 6 Sat) of a month
  if(d.getMonth() + 1 !== r.month) return null;
  var first = evDate_(d.getFullYear(), r.month, 1), day = 1 + ((r.dow - first.getDay() + 7) % 7) + 7 * (r.n - 1);
  return d.getDate() === day ? {from: evDate_(d.getFullYear(), r.month, day), to: evDate_(d.getFullYear(), r.month, day)} : null;
}
function evWindow_(day, d){
  if(day.table){ var t = EVENT_TABLES[day.table] || {}, w = null; for(var y = d.getFullYear() - 1; y <= d.getFullYear() + 1 && !w; y++){ if(t[y]){ var a = t[y].split('-').map(Number), c = evDate_(y, a[0], a[1]); if(Math.abs(evDayNum_(c) - evDayNum_(d)) <= (day.span || 0)) w = {from: evAdd_(c, -(day.span || 0)), to: evAdd_(c, day.span || 0)}; } } return w; }
  if(day.nth) return evNth_(d, day.nth);
  if(day.to) return evRange_(d, day.md, day.to);
  return evOn_(d, day.md, 0);
}
function evOut_(day, w, extra){
  var o = {id: day.id, k: day.id, kind: 'day', icon: day.icon, art: day.art || null, flag: day.flag || '', title: day.en, en: day.en, th: day.th, zh: day.zh || '',
    feel: day.feel ? {en: day.feel[0], th: day.feel[1]} : null, fact: day.fact || '', factTh: day.factTh || '', goal: EVENT_DAY_GOAL,
    from: evYmd_(w.from), to: evYmd_(w.to), days: evDayNum_(w.to) - evDayNum_(w.from) + 1};
  for(var x in (extra || {})) o[x] = extra[x];
  return o;
}
// The special day for a date. birthdays = {name: 'MM-DD'} · family = [{md: 'MM-DD', name, icon}] (Settings FamilyDays) · appBday = 'MM-DD' (Settings AppBirthday).
// Order: 🎂 birthday › 🏡 family day › 🎮 app birthday › a festival over a small 🔬 STEAM day (small: true) › the SHORTEST window
// (a day inside Space Week wins over the week; Halloween's 1 day wins over Loy Krathong's 3 — the same as the old Welcome Show).
function eventDayFor(d, birthdays, family, appBday){
  var m = evMd_(d), one = {from: d, to: d};
  var bd = Object.keys(birthdays || {}).filter(function(n){ return String(birthdays[n]).slice(-5) === m; });
  if(bd.length) return evOut_({id: 'birthday', icon: '🎂', art: 'birthday', en: 'Happy birthday, ' + bd.join(' & ') + '! 🎂', th: 'สุขสันต์วันเกิด ' + bd.join(' และ ') + '! 🎂',
    feel: ['Today is a day to feel special — and to say thank you to the people who love you.', 'วันนี้เป็นวันพิเศษของหนู — อย่าลืมขอบคุณคนที่รักหนูนะ']}, one, {who: bd[0], all: bd});
  var fam = (family || []).filter(function(f){ return f && String(f.md).slice(-5) === m && f.name; })[0];
  if(fam) return evOut_({id: 'family', icon: fam.icon || '🏡', art: null, en: (fam.icon || '🏡') + ' ' + fam.name + '!', th: (fam.icon || '🏡') + ' ' + (fam.th || fam.name) + '!',
    feel: ['A family day — tell someone why you are glad they are here.', 'วันของครอบครัว — บอกใครสักคนว่าดีใจที่มีเขาอยู่']}, one, {name: fam.name});
  if((appBday || EVENT_APP_BDAY) === m) return evOut_({id: 'appbday', icon: '🎮', art: 'birthday', en: 'Happy birthday, STEAM Playground! 🎮', th: 'สุขสันต์วันเกิด STEAM Playground! 🎮',
    feel: ['Everything here started with one small idea — what small idea could YOU start?', 'ทุกอย่างที่นี่เริ่มจากไอเดียเล็ก ๆ — หนูอยากเริ่มไอเดียอะไรบ้าง?']}, one);
  var best = null;
  EVENT_DAYS.forEach(function(day){ var w = evWindow_(day, d); if(!w) return; var len = evDayNum_(w.to) - evDayNum_(w.from) + (day.small ? 1000 : 0); if(!best || len < best.len) best = {day: day, w: w, len: len}; });
  return best ? evOut_(best.day, best.w) : null;
}
// The STEAM week a date sits in: letter, featured game + family goal, Monday → Sunday, Weekend Cup = Sat + Sun.
function steamWeekFor(d){
  var e = EVENT_WEEK_EPOCH, idx = Math.floor((evDayNum_(d) - evDayNum_(evDate_(e[0], e[1], e[2]))) / 7);
  var letter = 'STEAMP'.charAt(((idx % 6) + 6) % 6), turn = Math.floor(idx / 6), pool = EVENT_WEEKS[letter], g = pool[((turn % pool.length) + pool.length) % pool.length];
  var mon = evAdd_(evDate_(e[0], e[1], e[2]), idx * 7), L = EVENT_LETTERS[letter];
  return {id: 'w' + evYmd_(mon), kind: 'week', letter: letter, icon: L.icon, en: L.en, th: L.th, index: idx, game: g.game, ids: g.ids.slice(),
    goal: {k: g.k, n: g.n, en: g.en, th: g.th}, from: evYmd_(mon), to: evYmd_(evAdd_(mon, 6)), cup: {from: evYmd_(evAdd_(mon, 5)), to: evYmd_(evAdd_(mon, 6))}};
}
// The next special days AFTER a date (for "coming next" lines; a day already running is not "next"): [{id, icon, title, from}] — calendar days only.
function eventNextDays(d, count){
  var out = [], seen = {};
  for(var i = 1; i <= 400 && out.length < (count || 3); i++){ var x = evAdd_(d, i), day = eventDayFor(x, {}, [], '00-00'); if(day && day.from > evYmd_(d) && !seen[day.id + day.from]){ seen[day.id + day.from] = 1; out.push({id: day.id, icon: day.icon, title: day.en, from: day.from}); } }
  return out;
}
// 📅 EVENT DAYS END

// 🎪 EVENTS SERVER (🧱 b5a — built into Events.gs by build_events.py; the calendar block above is shared with EventKit.html)
// Counts everything from rows the boot already read (scoreRows_ memo + getSettings memo) → 0 extra Sheet reads. Nothing is written in b5a.
var EVENTS_NOW_ = null;   // tests: gas.ctx.EVENTS_NOW_ = new Date(2026, 10, 24, 10) — the server's "today" for events
function eventsNow_() { return EVENTS_NOW_ || new Date(); }
function eventBirthdays_(players, st) {
  const out = {};
  (players || []).forEach(p => { const v = String(st['Birthday_' + p.Name] || ''); if (/^\d{2}-\d{2}$/.test(v)) out[p.Name] = v; });
  return out;
}
function eventFamilyDays_(st) {   // 🏡 Settings FamilyDays = [{md: 'MM-DD', name, icon}] (⚙️ Setup adds them in B5d)
  const v = jsonSetting_(st, 'FamilyDays', []);
  return Array.isArray(v) ? v.filter(f => f && /^\d{2}-\d{2}$/.test(String(f.md || '')) && String(f.name || '').trim()).slice(0, 20) : [];
}
function eventAppBday_(st) { const v = String(st.AppBirthday || ''); return /^\d{2}-\d{2}$/.test(v) ? v : ''; }
// Rows of the active players inside [from, to] ('yyyy-mm-dd'), counted per player.
function eventCount_(rows, names, from, to, test) {
  const by = {}; names.forEach(n => { by[n] = 0; });
  rows.forEach(r => { const d = String(r.date).slice(0, 10); if (by[r.name] === undefined || d < from || d > to || !test(r)) return; by[r.name]++; });
  return by;
}
// 🤝 the week's family goal: ONE bar — every player's rows of the featured game add up (Basic counts the same as Hardcore).
// The goal is sized for 4 players, scaled to the family (never under 3).
function eventWeekGoal_(week, rows, names) {
  const ids = {}; week.ids.forEach(i => { ids[i] = 1; });
  const by = eventCount_(rows, names, week.from, week.to, r => !!ids[r.game] && (week.goal.k === 'plays' || r.stars > 0));
  const have = Object.keys(by).reduce((a, n) => a + by[n], 0), need = Math.max(3, Math.round(week.goal.n * Math.max(1, names.length) / 4));
  return { k: week.goal.k, need: need, have: Math.min(have, need), raw: have, done: have >= need, by: by, en: week.goal.en, th: week.goal.th };
}
// 🎉 the day goal: each player plays N different games inside the day's window; the family bar = Σ min(own, N).
function eventDayGoal_(day, rows, names) {
  const n = day.goal.n, seen = {};
  names.forEach(p => { seen[p] = {}; });
  rows.forEach(r => { const d = String(r.date).slice(0, 10); if (seen[r.name] && d >= day.from && d <= day.to) seen[r.name][r.game] = 1; });
  const by = {}; let have = 0;
  names.forEach(p => { by[p] = Object.keys(seen[p]).length; have += Math.min(by[p], n); });
  return { k: day.goal.k, n: n, need: n * names.length, have: have, done: have >= n * names.length, by: by, en: day.goal.en, th: day.goal.th };
}
// Everything a page needs about today's events (Dashboard boot, b5a; cover / result card in B5c; Cups b5d).
function eventsFor_(players, now, st) {
  now = now || eventsNow_(); st = st || getSettings_();
  const names = (players || []).map(p => p.Name), rows = scoreRows_();
  const day = eventDayFor(now, eventBirthdays_(players, st), eventFamilyDays_(st), eventAppBday_(st));
  const week = steamWeekFor(now);
  eventGameInfo_(week);
  week.family = eventWeekGoal_(week, rows, names);
  eventCupFill_(week, rows, names, evYmd_(now));                                                     // 🏆 b5d: this week's Cup + last weekend's podium
  const lastW = steamWeekFor(evAdd_(now, -7)); let last = null;
  if (lastW.cup.from >= EVENT_CUP_FROM_) { eventGameInfo_(lastW); eventCupFill_(lastW, rows, names, evYmd_(now)); if (lastW.cup.list.length) last = eventCupOut_(lastW); }
  if (day) day.family = eventDayGoal_(day, rows, names);
  return { v: 1, today: evYmd_(now), on: st.EventsOff !== 'yes', day: day, week: week, last: last, next: eventNextDays(now, 3) };
}
// 🎮 the featured game's name · icon · page (BUILT_IN_GAMES, no read) — the Dashboard chip / sheet / news show it (b5b)
var EVENT_GAME_EXTRA_ = {'stacking-sim': {GameName: 'Stack It!', Icon: '🏗️', PageRoute: 'stacking'}};
// 🏆 WEEKEND CUP (🧱 b5d, plan §2 + P3): Sat + Sun in the week's featured game. Points = the ⭐ of your 10 best runs + 2 for every level where you beat
// YOUR OWN best (a first run on a level counts too; once per level) → a small child on 🌱 Basic can win. Counted from the Scores memo, nothing written.
// Ties share a place. A player who only took part (0 points) is listed without a place.
var EVENT_CUP_FROM_ = '2026-12-26';              // the first Cup weekend (b5d went live in the week before)
var EVENT_CUP_ = { runs: 10, best: 2, miles: [6, 4, 3], back: 4 };   // back = a medal can still be fetched for 4 weeks
function eventCupList_(week, rows, names) {
  const ids = {}, P = {}, best = {}, byScore = {}; week.ids.forEach(i => { ids[i] = 1; });
  names.forEach(n => { P[n] = { n: n, stars: [], beat: {}, plays: 0 }; });
  const mine = rows.filter(r => ids[r.game] && P[r.name] && String(r.date).slice(0, 10) <= week.cup.to);
  mine.forEach(r => { if (r.score > 0) byScore[r.game] = 1; });
  const val = r => byScore[r.game] ? r.score : r.stars > 0 ? r.stars * 100000 - Math.min(99999, r.timeSec > 0 ? r.timeSec : 99999) : 0;   // same rule as the cover's 📈 Most improved
  mine.map((r, i) => [r, i]).sort((a, b) => a[0].date < b[0].date ? -1 : a[0].date > b[0].date ? 1 : a[1] - b[1]).forEach(x => {
    const r = x[0], k = r.name + '|' + r.game + '|' + r.level, v = val(r), p = P[r.name];
    if (String(r.date).slice(0, 10) >= week.cup.from) { p.plays++; p.stars.push(Math.max(0, Math.min(3, r.stars))); if (v > 0 && !(v <= best[k])) p.beat[k] = 1; }
    if (v > 0 && !(v <= best[k])) best[k] = v;
  });
  const list = names.map(n => P[n]).filter(p => p.plays > 0).map(p => {
    const stars = p.stars.sort((a, b) => b - a).slice(0, EVENT_CUP_.runs).reduce((a, b) => a + b, 0), bests = Object.keys(p.beat).length;
    return { n: p.n, pts: stars + bests * EVENT_CUP_.best, stars: stars, bests: bests, plays: p.plays, place: 0 };
  });
  list.forEach(p => { if (p.pts > 0) p.place = 1 + list.filter(q => q.pts > p.pts).length; });
  return list.map((p, i) => [p, i]).sort((a, b) => b[0].pts - a[0].pts || a[1] - b[1]).map(x => x[0]);   // same points = family order
}
function eventCupFill_(week, rows, names, today) {
  const c = week.cup; c.id = 'cup:' + week.from; c.on = c.from >= EVENT_CUP_FROM_;
  c.state = today < c.from ? 'soon' : today > c.to ? 'done' : 'live'; c.list = !c.on || c.state === 'soon' ? [] : eventCupList_(week, rows, names);
  return c;
}
function eventCupOut_(w) { return { id: w.cup.id, from: w.cup.from, to: w.cup.to, state: w.cup.state, list: w.cup.list, letter: w.letter, game: w.game, ids: w.ids, gname: w.gname, gicon: w.gicon, route: w.route, en: w.en, th: w.th }; }
// the cover's 🏆 board (GameFrame boardsOf): the running Cup of this game, else last weekend's podium — champions stay on the cover all next week
function eventCupBoard_(ev, gameId) {
  if (!ev || ev.err || ev.on === false) return [];
  const w = ev.week, c = w && w.ids.indexOf(gameId) >= 0 && w.cup.state === 'live' && w.cup.list.length ? w.cup : ev.last && ev.last.ids.indexOf(gameId) >= 0 ? ev.last : null;
  return c ? c.list.filter(p => p.place > 0).slice(0, 3).map(p => ({ name: p.n, v: p.pts, t: ['🥇', '🥈', '🥉'][p.place - 1] + ' ' + p.pts })) : [];
}
// a finished Cup by its id ('cup:<Monday>') → {week, me} or why not; only the last EVENT_CUP_.back Cups can still be fetched
function eventCupById_(id, name, rows, names) {
  const m = /^cup:(\d{4})-(\d{2})-(\d{2})$/.exec(id); if (!m) return null;
  const w = steamWeekFor(evDate_(+m[1], +m[2], +m[3])), today = evYmd_(eventsNow_());
  if (w.from !== id.slice(4) || w.cup.from < EVENT_CUP_FROM_) return { why: 'over' };
  if (today <= w.cup.to) return { why: 'notyet' };
  if (w.from < evYmd_(evAdd_(eventsNow_(), -7 * EVENT_CUP_.back - 6))) return { why: 'over' };
  eventCupFill_(w, rows, names, today); const me = w.cup.list.filter(p => p.n === name)[0];
  return me ? { week: w, me: me, miles: EVENT_CUP_.miles[me.place - 1] || 0 } : { why: 'helper' };
}
function eventCupCan_(name, stamps, rows, names) {
  const out = [], now = eventsNow_();
  for (let i = EVENT_CUP_.back; i >= 1; i--) { const id = 'cup:' + steamWeekFor(evAdd_(now, -7 * i)).from; if (stamps[id]) continue; const c = eventCupById_(id, name, rows, names); if (c && c.me) out.push(id); }
  return out;
}
// 🏁 after a save on a Cup weekend: my true points now (the result card asks once)
function cupNow(name) {
  const players = activePlayers_(listProfilesFull()), ev = eventsFor_(players, null, getSettings_()), c = ev.week.cup;
  return { state: c.state, list: c.list, me: c.list.filter(p => p.n === String(name || ''))[0] || null };
}
// ⚙️ Setup: 🏡 family days ("Grandma visits 14 Mar") + 🎮 the app's own birthday. The grown-up PIN is checked here.
function saveFamilyDays(list, appBday, adminPin) {
  if (!verifyAdminPin(adminPin)) throw new Error('The grown-up PIN is not right.');
  const good = v => { const m = /^(\d{2})-(\d{2})$/.exec(String(v || '')); return !!m && +m[1] >= 1 && +m[1] <= 12 && +m[2] >= 1 && +m[2] <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][+m[1] - 1]; };
  const out = (Array.isArray(list) ? list : []).slice(0, 20).map(f => ({ md: String(f && f.md || ''), name: String(f && f.name || '').replace(/[<>\r\n]/g, '').trim().slice(0, 30), icon: String(f && f.icon || '🏡').slice(0, 8) }));
  if (out.some(f => !good(f.md) || !f.name)) throw new Error('Each family day needs a name, a month and a day.');
  if (appBday && !good(appBday)) throw new Error('Pick a month and a day.');
  out.sort((a, b) => a.md < b.md ? -1 : a.md > b.md ? 1 : 0);
  saveSetting_('FamilyDays', JSON.stringify(out)); saveSetting_('AppBirthday', String(appBday || ''));
  return { ok: true, days: out, appBday: String(appBday || '') };
}
function eventGameInfo_(week) {
  const g = (typeof BUILT_IN_GAMES !== 'undefined' ? BUILT_IN_GAMES : []).filter(x => x.GameID === week.game)[0] || EVENT_GAME_EXTRA_[week.game] || {};
  week.gname = g.GameName || week.game; week.gicon = g.Icon || '🎮'; week.route = g.PageRoute || week.game; return week;
}
function safeEvents_(players, st) { try { return eventsFor_(players, null, st); } catch (e) { return { v: 1, err: String(e && e.message || e) }; } }
// 🎪 B5c — covers · result card · claims (🧱 b5c — appended to server.js; plan "Events — full plan.md" §17)
// The 🎬 cover's ONE getGameLeaders call carries `events` (+ `mine` for the player) → 0 extra calls, 0 extra reads (players, Scores and
// Settings are already read by that call). A claim is the only write: Miles tab (addMiles_) + Settings EventStamps_<Name> (JSON).
var EVENT_REWARD_ = {day: 5, week: 10};          // 🛣️ every helper when the family goal is done (plan §2)
var EVENT_BONUS_FROM_ = '2026-11-23';            // ⚡ ×2 miles count from the first full STEAM week after the calendar went live (b5a 2026-11-21)
function eventGoals_(ev) {                       // the claimable goals of today: [{id, kind, fam, icon, en, th}]
  const out = [];
  if (!ev || ev.err) return out;
  if (ev.day && ev.day.family) out.push({ id: 'day:' + ev.day.id + ':' + ev.day.from, kind: 'day', fam: ev.day.family, icon: ev.day.icon, en: ev.day.en, th: ev.day.th, miles: EVENT_REWARD_.day });
  if (ev.week && ev.week.family) out.push({ id: 'week:' + ev.week.from, kind: 'week', fam: ev.week.family, icon: ev.week.icon, en: ev.week.en, th: ev.week.th, miles: EVENT_REWARD_.week });
  return out;
}
function eventStamps_(st, name) { const v = jsonSetting_(st, 'EventStamps_' + name, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
// what THIS player needs on a cover / result card: goals ready to claim · today's games (a day goal counts a NEW game only) · stamps so far
function eventMine_(name, ev, st, names) {
  if (!name || !ev || ev.err) return null;
  const stamps = eventStamps_(st, name), can = [], games = {};
  eventGoals_(ev).forEach(g => { if (g.fam.done && (g.fam.by[name] || 0) > 0 && !stamps[g.id]) can.push(g.id); });
  if (names && names.length) eventCupCan_(name, stamps, scoreRows_(), names).forEach(id => can.push(id));   // 🏆 b5d: medals not fetched yet
  if (ev.day) scoreRows_().forEach(r => { const d = String(r.date).slice(0, 10); if (r.name === name && d >= ev.day.from && d <= ev.day.to) games[r.game] = 1; });
  return { name: name, can: can, games: Object.keys(games), stamps: Object.keys(stamps).length, got: Object.keys(stamps).filter(k => eventGoals_(ev).some(g => g.id === k)) };
}
function eventsForCover_(players, st, name) {
  const ev = typeof safeEvents_ === 'function' ? safeEvents_(players, st) : null;
  if (ev && !ev.err) { ev.mine = eventMine_(name, ev, st, (players || []).map(p => p.Name)); ev.reward = EVENT_REWARD_; }
  return ev;
}
// 🎟️ claim a finished family goal — counted again here from fresh rows (never trusts the page); once per player per goal
function claimEvent(name, id) {
  name = String(name || '').slice(0, 40); id = String(id || '').slice(0, 60);
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const players = activePlayers_(listProfilesFull());
    if (!players.some(p => p.Name === name)) return { ok: false, why: 'player' };
    const st = getSettings_();
    if (id.indexOf('cup:') === 0) return claimCup_(name, id, st, players.map(p => p.Name));   // 🏆 b5d
    const ev = eventsFor_(players, null, st), g = eventGoals_(ev).filter(x => x.id === id)[0];
    if (!g) return { ok: false, why: 'over' };                       // the day / week is over (or a wrong id)
    if (!g.fam.done) return { ok: false, why: 'notyet', have: g.fam.have, need: g.fam.need };
    if (!(g.fam.by[name] > 0)) return { ok: false, why: 'helper' };  // only helpers (≥ 1 play) get the reward
    const stamps = eventStamps_(st, name);
    if (stamps[id]) return { ok: true, already: true, stamp: stamps[id] };
    const miles = addMiles_(name, g.miles, 'event:' + id);
    stamps[id] = { at: evYmd_(eventsNow_()), icon: g.icon, en: g.en, th: g.th, miles: miles };
    saveSetting_('EventStamps_' + name, JSON.stringify(stamps));
    return { ok: true, id: id, miles: miles, stamp: stamps[id], kind: g.kind };
  } finally { lock.releaseLock(); }
}
// 🏆 the Cup medal: once per player per Cup, only when the weekend is over; the place is counted again here
function claimCup_(name, id, st, names) {
  const c = eventCupById_(id, name, scoreRows_(), names);
  if (!c || !c.me) return { ok: false, why: c ? c.why : 'over' };
  const stamps = eventStamps_(st, name); if (stamps[id]) return { ok: true, already: true, stamp: stamps[id] };
  const miles = c.miles ? addMiles_(name, c.miles, 'event:' + id) : 0; eventGameInfo_(c.week);
  stamps[id] = { at: c.week.cup.to, icon: '🏆', en: 'Weekend Cup', th: 'ถ้วยสุดสัปดาห์', miles: miles, place: c.me.place, pts: c.me.pts, game: c.week.gname, gicon: c.week.gicon, letter: c.week.letter };
  saveSetting_('EventStamps_' + name, JSON.stringify(stamps));
  return { ok: true, id: id, miles: miles, stamp: stamps[id], kind: 'cup' };
}
// ⚡ ×2 miles in the week's featured game: the level miles of every cleared row of it inside its own week count again (counted, nothing written)
function eventMilesBonus_(name) {
  const W = {}; let bonus = 0;
  scoreRows_().forEach(r => {
    if (r.name !== name || !(r.stars > 0) || !(r.level >= 0)) return;
    const d = String(r.date).slice(0, 10); if (d < EVENT_BONUS_FROM_) return;
    const w = W[d] || (W[d] = steamWeekFor(evDate_(+d.slice(0, 4), +d.slice(5, 7), +d.slice(8, 10))));
    if (w.ids.indexOf(r.game) >= 0) bonus += (r.level >= 5 ? 8 : r.level + 1) + Math.min(3, r.stars);
  });
  return bonus;
}
// (b5d) END OF Events.gs

;
/* ===== NurterraceServer.gs ===== */
/* NurterraceServer.gs — 🪴 Nurterrace (nur-r6): what every player's pet wants, for the bubbles on "Who's playing?" (PetBubble.html).
   Read only. Reads the players' Nurterrace saves (Settings rows Save_nurterrace_<Name>_1) and sends only what the bubble needs, never the whole save.
   Nothing is sent while the game is hidden (Status Soon). */
function petSign_(json) {
  let d; try { d = JSON.parse(json); } catch (e) { return null; }
  d = d && d.data; if (!d || typeof d !== 'object') return null;
  const pets = Array.isArray(d.pets) ? d.pets : [], s = pets.find(p => p && p.id === d.cur) || pets[pets.length - 1]; if (!s || typeof s !== 'object') return null;
  const W = ['feed', 'play', 'clean', 'cuddle'], txt = (v, n) => String(v == null ? '' : v).slice(0, n), num = v => Math.max(0, Math.min(99999, Math.floor(Number(v) || 0))), list = l => (Array.isArray(l) ? l : []).filter(w => W.indexOf(w) >= 0).slice(0, 4);
  const face = txt(d.face, 18001);
  return { pet: txt(s.pet, 12).replace(/[^a-z]/g, ''), look: txt(s.look, 12).replace(/[^a-z_]/g, ''), name: txt(s.name, 40), egg: txt(s.egg, 12).replace(/[^a-z]/g, ''), home: s.home ? 1 : 0, n: num(s.n), idle: num(s.idle), date: /^\d{4}-\d\d-\d\d$/.test(String(s.date)) ? s.date : '', phase: txt(s.phase, 6).replace(/[^a-z]/g, ''), order: list(s.order), i: num(s.i), next: list(s.next), face: face.length < 18000 && /^data:image\/jpeg;base64,[A-Za-z0-9+\/]+=*$/.test(face) ? face : '' };
}
function getPetSigns() {
  const g = BUILT_IN_GAMES.find(x => x.GameID === 'nurterrace'), out = {}; if (!g || g.Status === 'Soon') return { pets: out };
  const C = typeof CacheService !== 'undefined' && CacheService.getScriptCache(), K = 'petSigns1'; try { const old = C && C.get(K), h = old && JSON.parse(old); if (h) { const P = C.getAll(petParts_(K, h)), all = petParts_(K, h).map(k => P[k]); if (all.every(Boolean)) return JSON.parse(all.join('')); } } catch (e) { }   // one minute for everybody: a Dashboard that opens does not read the Sheet again
  const st = getSettings_();
  activePlayers_(listProfilesFull()).forEach(p => { const v = st['Save_nurterrace_' + p.Name + '_1'], s = v ? safePetSign_(v) : null; if (s) out[p.Name] = s; });
  try { if (C) { const j = JSON.stringify({ pets: out }), h = { id: Date.now(), n: Math.ceil(j.length / 30000) }; petParts_(K, h).forEach((k, i) => C.put(k, j.slice(i * 30000, (i + 1) * 30000), 70)); C.put(K, JSON.stringify(h), 60); } } catch (e) { }   // nur-r7: the faces are bigger now, one cache box holds 100 KB, so the list is kept in pieces
  return { pets: out };
}
function petParts_(K, h) { return Array.from({ length: h.n }, (x, i) => K + '_' + h.id + '_' + i); }
function safePetSign_(v) { try { return petSign_(v); } catch (e) { return null; } }   // one broken save never takes the bubbles of the others
// (nur-r7) END OF NurterraceServer.gs

;
/* ===== on the device only: the grown-up PIN arrives hashed from the family Sheet (OfflineSync.gs) ===== */
function verifyAdminPin(pin) { var s = String(getSettings_().AdminPIN || ''), p = String(pin || ''); if (!p || !s) return false; triesStop_('admin'); var ok = s.indexOf('#sha256:') === 0 ? s.slice(8) === __hex('steam-admin:' + p) : s === p; if (ok) triesClear_('admin'); else triesWrong_('admin', p); return ok; }
return {"include": typeof include === 'function' ? include : undefined,
"includeGroup": typeof includeGroup === 'function' ? includeGroup : undefined,
"setupDataCenter": typeof setupDataCenter === 'function' ? setupDataCenter : undefined,
"setupGamesTab": typeof setupGamesTab === 'function' ? setupGamesTab : undefined,
"setupLevelsTab": typeof setupLevelsTab === 'function' ? setupLevelsTab : undefined,
"setupProfilesTab": typeof setupProfilesTab === 'function' ? setupProfilesTab : undefined,
"setupProgressTab": typeof setupProgressTab === 'function' ? setupProgressTab : undefined,
"setupSettingsTab": typeof setupSettingsTab === 'function' ? setupSettingsTab : undefined,
"doGet": typeof doGet === 'function' ? doGet : undefined,
"getGames": typeof getGames === 'function' ? getGames : undefined,
"getLevels": typeof getLevels === 'function' ? getLevels : undefined,
"getOrCreateProfile": typeof getOrCreateProfile === 'function' ? getOrCreateProfile : undefined,
"listProfiles": typeof listProfiles === 'function' ? listProfiles : undefined,
"createProfile": typeof createProfile === 'function' ? createProfile : undefined,
"listProfilesFull": typeof listProfilesFull === 'function' ? listProfilesFull : undefined,
"deactivateProfile": typeof deactivateProfile === 'function' ? deactivateProfile : undefined,
"reactivateProfile": typeof reactivateProfile === 'function' ? reactivateProfile : undefined,
"removeProfile": typeof removeProfile === 'function' ? removeProfile : undefined,
"wdPing": typeof wdPing === 'function' ? wdPing : undefined,
"getSettings": typeof getSettings === 'function' ? getSettings : undefined,
"saveSettings": typeof saveSettings === 'function' ? saveSettings : undefined,
"saveMusic": typeof saveMusic === 'function' ? saveMusic : undefined,
"saveMusicPicks": typeof saveMusicPicks === 'function' ? saveMusicPicks : undefined,
"saveAvaRealm": typeof saveAvaRealm === 'function' ? saveAvaRealm : undefined,
"saveGearideLooks": typeof saveGearideLooks === 'function' ? saveGearideLooks : undefined,
"saveGearideCup": typeof saveGearideCup === 'function' ? saveGearideCup : undefined,
"saveFavorites": typeof saveFavorites === 'function' ? saveFavorites : undefined,
"getScreenTimeMinutesForAge": typeof getScreenTimeMinutesForAge === 'function' ? getScreenTimeMinutesForAge : undefined,
"verifyAdminPin": typeof verifyAdminPin === 'function' ? verifyAdminPin : undefined,
"setAdminPin": typeof setAdminPin === 'function' ? setAdminPin : undefined,
"getProgress": typeof getProgress === 'function' ? getProgress : undefined,
"saveProgress": typeof saveProgress === 'function' ? saveProgress : undefined,
"getLeaderboard": typeof getLeaderboard === 'function' ? getLeaderboard : undefined,
"getDashboardData": typeof getDashboardData === 'function' ? getDashboardData : undefined,
"getModesFor": typeof getModesFor === 'function' ? getModesFor : undefined,
"markModeTried": typeof markModeTried === 'function' ? markModeTried : undefined,
"saveFamilyCup": typeof saveFamilyCup === 'function' ? saveFamilyCup : undefined,
"saveBoardResult": typeof saveBoardResult === 'function' ? saveBoardResult : undefined,
"saveBoardCup": typeof saveBoardCup === 'function' ? saveBoardCup : undefined,
"saveBoardMatch": typeof saveBoardMatch === 'function' ? saveBoardMatch : undefined,
"savePlayerBirthday": typeof savePlayerBirthday === 'function' ? savePlayerBirthday : undefined,
"getGameroomData": typeof getGameroomData === 'function' ? getGameroomData : undefined,
"bookOpen": typeof bookOpen === 'function' ? bookOpen : undefined,
"markBooksSeen": typeof markBooksSeen === 'function' ? markBooksSeen : undefined,
"setBookLang": typeof setBookLang === 'function' ? setBookLang : undefined,
"setBooksAll": typeof setBooksAll === 'function' ? setBooksAll : undefined,
"getAchievementsData": typeof getAchievementsData === 'function' ? getAchievementsData : undefined,
"getAdminData": typeof getAdminData === 'function' ? getAdminData : undefined,
"getMazeData": typeof getMazeData === 'function' ? getMazeData : undefined,
"saveMazeResult": typeof saveMazeResult === 'function' ? saveMazeResult : undefined,
"getLevelGameData": typeof getLevelGameData === 'function' ? getLevelGameData : undefined,
"saveEyesDaily": typeof saveEyesDaily === 'function' ? saveEyesDaily : undefined,
"saveBeatSong": typeof saveBeatSong === 'function' ? saveBeatSong : undefined,
"styleSongsSheet": typeof styleSongsSheet === 'function' ? styleSongsSheet : undefined,
"saveMySong": typeof saveMySong === 'function' ? saveMySong : undefined,
"deleteMySong": typeof deleteMySong === 'function' ? deleteMySong : undefined,
"likeFamilySong": typeof likeFamilySong === 'function' ? likeFamilySong : undefined,
"playedFamilySong": typeof playedFamilySong === 'function' ? playedFamilySong : undefined,
"saveBeatPart": typeof saveBeatPart === 'function' ? saveBeatPart : undefined,
"saveLevelResult": typeof saveLevelResult === 'function' ? saveLevelResult : undefined,
"styleScoresSheet": typeof styleScoresSheet === 'function' ? styleScoresSheet : undefined,
"getGameLeaders": typeof getGameLeaders === 'function' ? getGameLeaders : undefined,
"savePlayerTheme": typeof savePlayerTheme === 'function' ? savePlayerTheme : undefined,
"getMiniData": typeof getMiniData === 'function' ? getMiniData : undefined,
"saveMiniResult": typeof saveMiniResult === 'function' ? saveMiniResult : undefined,
"styleFeatsSheet": typeof styleFeatsSheet === 'function' ? styleFeatsSheet : undefined,
"getWisCardsData": typeof getWisCardsData === 'function' ? getWisCardsData : undefined,
"getImaWordStickers": typeof getImaWordStickers === 'function' ? getImaWordStickers : undefined,
"getGlobearthData": typeof getGlobearthData === 'function' ? getGlobearthData : undefined,
"getPicPool": typeof getPicPool === 'function' ? getPicPool : undefined,
"getSfxPack": typeof getSfxPack === 'function' ? getSfxPack : undefined,
"getSurfPack": typeof getSurfPack === 'function' ? getSurfPack : undefined,
"getWisArt": typeof getWisArt === 'function' ? getWisArt : undefined,
"saveWisDaily": typeof saveWisDaily === 'function' ? saveWisDaily : undefined,
"saveNogDaily": typeof saveNogDaily === 'function' ? saveNogDaily : undefined,
"getFlingDaily": typeof getFlingDaily === 'function' ? getFlingDaily : undefined,
"saveFlingDaily": typeof saveFlingDaily === 'function' ? saveFlingDaily : undefined,
"getTreasodeDaily": typeof getTreasodeDaily === 'function' ? getTreasodeDaily : undefined,
"saveTreasodeDaily": typeof saveTreasodeDaily === 'function' ? saveTreasodeDaily : undefined,
"saveBoxDaily": typeof saveBoxDaily === 'function' ? saveBoxDaily : undefined,
"saveNogRange": typeof saveNogRange === 'function' ? saveNogRange : undefined,
"saveNogSwipe": typeof saveNogSwipe === 'function' ? saveNogSwipe : undefined,
"saveNogCup": typeof saveNogCup === 'function' ? saveNogCup : undefined,
"saveNogWay": typeof saveNogWay === 'function' ? saveNogWay : undefined,
"saveWisDeck": typeof saveWisDeck === 'function' ? saveWisDeck : undefined,
"saveFeats": typeof saveFeats === 'function' ? saveFeats : undefined,
"savePlayerTitle": typeof savePlayerTitle === 'function' ? savePlayerTitle : undefined,
"saveHouse": typeof saveHouse === 'function' ? saveHouse : undefined,
"moveHouse": typeof moveHouse === 'function' ? moveHouse : undefined,
"saveNogWorn": typeof saveNogWorn === 'function' ? saveNogWorn : undefined,
"saveNogBag": typeof saveNogBag === 'function' ? saveNogBag : undefined,
"geoJourneyDone": typeof geoJourneyDone === 'function' ? geoJourneyDone : undefined,
"getMyItems": typeof getMyItems === 'function' ? getMyItems : undefined,
"getItemsData": typeof getItemsData === 'function' ? getItemsData : undefined,
"markItemsSeen": typeof markItemsSeen === 'function' ? markItemsSeen : undefined,
"saveRoomStats": typeof saveRoomStats === 'function' ? saveRoomStats : undefined,
"styleWardrobeSheet": typeof styleWardrobeSheet === 'function' ? styleWardrobeSheet : undefined,
"styleGhostsSheet": typeof styleGhostsSheet === 'function' ? styleGhostsSheet : undefined,
"getGhostData": typeof getGhostData === 'function' ? getGhostData : undefined,
"saveGhost": typeof saveGhost === 'function' ? saveGhost : undefined,
"styleCreationsSheet": typeof styleCreationsSheet === 'function' ? styleCreationsSheet : undefined,
"getWorkshopData": typeof getWorkshopData === 'function' ? getWorkshopData : undefined,
"saveCreation": typeof saveCreation === 'function' ? saveCreation : undefined,
"deleteCreation": typeof deleteCreation === 'function' ? deleteCreation : undefined,
"setInShow": typeof setInShow === 'function' ? setInShow : undefined,
"voteCreation": typeof voteCreation === 'function' ? voteCreation : undefined,
"giveCreation": typeof giveCreation === 'function' ? giveCreation : undefined,
"getDailyData": typeof getDailyData === 'function' ? getDailyData : undefined,
"grantJoySkin": typeof grantJoySkin === 'function' ? grantJoySkin : undefined,
"claimDaily": typeof claimDaily === 'function' ? claimDaily : undefined,
"styleComicsSheet": typeof styleComicsSheet === 'function' ? styleComicsSheet : undefined,
"saveComic": typeof saveComic === 'function' ? saveComic : undefined,
"getComicBook": typeof getComicBook === 'function' ? getComicBook : undefined,
"voteComic": typeof voteComic === 'function' ? voteComic : undefined,
"deleteComic": typeof deleteComic === 'function' ? deleteComic : undefined,
"verifyPlayerPin": typeof verifyPlayerPin === 'function' ? verifyPlayerPin : undefined,
"getPlayerDoor": typeof getPlayerDoor === 'function' ? getPlayerDoor : undefined,
"setPlayerPin": typeof setPlayerPin === 'function' ? setPlayerPin : undefined,
"setPlayerPics": typeof setPlayerPics === 'function' ? setPlayerPics : undefined,
"setPlayerWay": typeof setPlayerWay === 'function' ? setPlayerWay : undefined,
"resetPlayerPin": typeof resetPlayerPin === 'function' ? resetPlayerPin : undefined,
"getRoomData": typeof getRoomData === 'function' ? getRoomData : undefined,
"saveAvatar": typeof saveAvatar === 'function' ? saveAvatar : undefined,
"getMyAvatar": typeof getMyAvatar === 'function' ? getMyAvatar : undefined,
"saveBody3d": typeof saveBody3d === 'function' ? saveBody3d : undefined,
"saveRoomPick": typeof saveRoomPick === 'function' ? saveRoomPick : undefined,
"getMyRoom": typeof getMyRoom === 'function' ? getMyRoom : undefined,
"saveMyRoom": typeof saveMyRoom === 'function' ? saveMyRoom : undefined,
"sendGift": typeof sendGift === 'function' ? sendGift : undefined,
"openGift": typeof openGift === 'function' ? openGift : undefined,
"tidyRoom": typeof tidyRoom === 'function' ? tidyRoom : undefined,
"styleFeedbackSheet": typeof styleFeedbackSheet === 'function' ? styleFeedbackSheet : undefined,
"sendFeedback": typeof sendFeedback === 'function' ? sendFeedback : undefined,
"tidyFeedback": typeof tidyFeedback === 'function' ? tidyFeedback : undefined,
"getMyFeedback": typeof getMyFeedback === 'function' ? getMyFeedback : undefined,
"getFeedbackList": typeof getFeedbackList === 'function' ? getFeedbackList : undefined,
"setFeedbackStatus": typeof setFeedbackStatus === 'function' ? setFeedbackStatus : undefined,
"applyFeedbackMarks": typeof applyFeedbackMarks === 'function' ? applyFeedbackMarks : undefined,
"rebuildFeedbackLog": typeof rebuildFeedbackLog === 'function' ? rebuildFeedbackLog : undefined,
"getShowroom": typeof getShowroom === 'function' ? getShowroom : undefined,
"saveShowroom": typeof saveShowroom === 'function' ? saveShowroom : undefined,
"getWordMeaning": typeof getWordMeaning === 'function' ? getWordMeaning : undefined,
"getWordPool": typeof getWordPool === 'function' ? getWordPool : undefined,
"noteWordsToRewrite": typeof noteWordsToRewrite === 'function' ? noteWordsToRewrite : undefined,
"rebuildWordsToRewriteLog": typeof rebuildWordsToRewriteLog === 'function' ? rebuildWordsToRewriteLog : undefined,
"checkWord": typeof checkWord === 'function' ? checkWord : undefined,
"authorizeWordLookup": typeof authorizeWordLookup === 'function' ? authorizeWordLookup : undefined,
"getWordsSeen": typeof getWordsSeen === 'function' ? getWordsSeen : undefined,
"saveWordsSeen": typeof saveWordsSeen === 'function' ? saveWordsSeen : undefined,
"saveSnaketale": typeof saveSnaketale === 'function' ? saveSnaketale : undefined,
"saveGeoJourney": typeof saveGeoJourney === 'function' ? saveGeoJourney : undefined,
"saveRacket": typeof saveRacket === 'function' ? saveRacket : undefined,
"saveBatstick": typeof saveBatstick === 'function' ? saveBatstick : undefined,
"saveWordJournal": typeof saveWordJournal === 'function' ? saveWordJournal : undefined,
"saveImaWord": typeof saveImaWord === 'function' ? saveImaWord : undefined,
"saveImaDaily": typeof saveImaDaily === 'function' ? saveImaDaily : undefined,
"saveImaDuel": typeof saveImaDuel === 'function' ? saveImaDuel : undefined,
"saveImaLab": typeof saveImaLab === 'function' ? saveImaLab : undefined,
"voteImaLab": typeof voteImaLab === 'function' ? voteImaLab : undefined,
"gridroneTrailData": typeof gridroneTrailData === 'function' ? gridroneTrailData : undefined,
"gridroneSaveHunt": typeof gridroneSaveHunt === 'function' ? gridroneSaveHunt : undefined,
"gridronePost": typeof gridronePost === 'function' ? gridronePost : undefined,
"gridroneMail": typeof gridroneMail === 'function' ? gridroneMail : undefined,
"gridroneDaily": typeof gridroneDaily === 'function' ? gridroneDaily : undefined,
"saveCrackaword": typeof saveCrackaword === 'function' ? saveCrackaword : undefined,
"saveBestiary": typeof saveBestiary === 'function' ? saveBestiary : undefined,
"getBestiary": typeof getBestiary === 'function' ? getBestiary : undefined,
"saveBestiaryPins": typeof saveBestiaryPins === 'function' ? saveBestiaryPins : undefined,
"getBestiaryAll": typeof getBestiaryAll === 'function' ? getBestiaryAll : undefined,
"savePyraLooks": typeof savePyraLooks === 'function' ? savePyraLooks : undefined,
"saveGoLook": typeof saveGoLook === 'function' ? saveGoLook : undefined,
"saveGoTricks": typeof saveGoTricks === 'function' ? saveGoTricks : undefined,
"savePpBook": typeof savePpBook === 'function' ? savePpBook : undefined,
"saveMathPrefs": typeof saveMathPrefs === 'function' ? saveMathPrefs : undefined,
"saveGameFile": typeof saveGameFile === 'function' ? saveGameFile : undefined,
"getGameFiles": typeof getGameFiles === 'function' ? getGameFiles : undefined,
"loadGameFile": typeof loadGameFile === 'function' ? loadGameFile : undefined,
"deleteGameFile": typeof deleteGameFile === 'function' ? deleteGameFile : undefined,
"setMainGameFile": typeof setMainGameFile === 'function' ? setMainGameFile : undefined,
"saveSkillTree": typeof saveSkillTree === 'function' ? saveSkillTree : undefined,
"startPoseSession": typeof startPoseSession === 'function' ? startPoseSession : undefined,
"doPost": typeof doPost === 'function' ? doPost : undefined,
"savePoseCollection": typeof savePoseCollection === 'function' ? savePoseCollection : undefined,
"saveBoothDesign": typeof saveBoothDesign === 'function' ? saveBoothDesign : undefined,
"savePoseTest": typeof savePoseTest === 'function' ? savePoseTest : undefined,
"styleArtifactsSheet": typeof styleArtifactsSheet === 'function' ? styleArtifactsSheet : undefined,
"getArtifactoryData": typeof getArtifactoryData === 'function' ? getArtifactoryData : undefined,
"artClaimDaily": typeof artClaimDaily === 'function' ? artClaimDaily : undefined,
"artCraft": typeof artCraft === 'function' ? artCraft : undefined,
"artFinish": typeof artFinish === 'function' ? artFinish : undefined,
"artGlow": typeof artGlow === 'function' ? artGlow : undefined,
"artLab": typeof artLab === 'function' ? artLab : undefined,
"artRecycle": typeof artRecycle === 'function' ? artRecycle : undefined,
"artGiveItem": typeof artGiveItem === 'function' ? artGiveItem : undefined,
"artRename": typeof artRename === 'function' ? artRename : undefined,
"artShelfPut": typeof artShelfPut === 'function' ? artShelfPut : undefined,
"artShelfTake": typeof artShelfTake === 'function' ? artShelfTake : undefined,
"artRequest": typeof artRequest === 'function' ? artRequest : undefined,
"artGive": typeof artGive === 'function' ? artGive : undefined,
"saveArtOutfits": typeof saveArtOutfits === 'function' ? saveArtOutfits : undefined,
"artRemix": typeof artRemix === 'function' ? artRemix : undefined,
"artGameDrop": typeof artGameDrop === 'function' ? artGameDrop : undefined,
"artShowSet": typeof artShowSet === 'function' ? artShowSet : undefined,
"artVote": typeof artVote === 'function' ? artVote : undefined,
"getArtStrip": typeof getArtStrip === 'function' ? getArtStrip : undefined,
"artDescribe": typeof artDescribe === 'function' ? artDescribe : undefined,
"artFamSave": typeof artFamSave === 'function' ? artFamSave : undefined,
"artFamRemove": typeof artFamRemove === 'function' ? artFamRemove : undefined,
"artTest": typeof artTest === 'function' ? artTest : undefined,
"artRepair": typeof artRepair === 'function' ? artRepair : undefined,
"sciChemSave": typeof sciChemSave === 'function' ? sciChemSave : undefined,
"getSciencetoryData": typeof getSciencetoryData === 'function' ? getSciencetoryData : undefined,
"getSciPlayer": typeof getSciPlayer === 'function' ? getSciPlayer : undefined,
"sciRun": typeof sciRun === 'function' ? sciRun : undefined,
"styleTypingTextsSheet": typeof styleTypingTextsSheet === 'function' ? styleTypingTextsSheet : undefined,
"getTyponsterTexts": typeof getTyponsterTexts === 'function' ? getTyponsterTexts : undefined,
"saveTyponsterText": typeof saveTyponsterText === 'function' ? saveTyponsterText : undefined,
"saveTyponsterTextBest": typeof saveTyponsterTextBest === 'function' ? saveTyponsterTextBest : undefined,
"setTyponsterText": typeof setTyponsterText === 'function' ? setTyponsterText : undefined,
"styleTypingDailySheet": typeof styleTypingDailySheet === 'function' ? styleTypingDailySheet : undefined,
"getTyponsterDaily": typeof getTyponsterDaily === 'function' ? getTyponsterDaily : undefined,
"saveTyponsterDaily": typeof saveTyponsterDaily === 'function' ? saveTyponsterDaily : undefined,
"styleStoriesSheet": typeof styleStoriesSheet === 'function' ? styleStoriesSheet : undefined,
"getTyponsterWords": typeof getTyponsterWords === 'function' ? getTyponsterWords : undefined,
"getTyponsterStories": typeof getTyponsterStories === 'function' ? getTyponsterStories : undefined,
"saveTyponsterStory": typeof saveTyponsterStory === 'function' ? saveTyponsterStory : undefined,
"postTyponsterStory": typeof postTyponsterStory === 'function' ? postTyponsterStory : undefined,
"getTyponsterPost": typeof getTyponsterPost === 'function' ? getTyponsterPost : undefined,
"replyTyponsterStory": typeof replyTyponsterStory === 'function' ? replyTyponsterStory : undefined,
"readTyponsterReply": typeof readTyponsterReply === 'function' ? readTyponsterReply : undefined,
"getTyponsterReplyFlag": typeof getTyponsterReplyFlag === 'function' ? getTyponsterReplyFlag : undefined,
"hideTyponsterStory": typeof hideTyponsterStory === 'function' ? hideTyponsterStory : undefined,
"unhideTyponsterStory": typeof unhideTyponsterStory === 'function' ? unhideTyponsterStory : undefined,
"pultrickCraftBoard": typeof pultrickCraftBoard === 'function' ? pultrickCraftBoard : undefined,
"globearthDaily": typeof globearthDaily === 'function' ? globearthDaily : undefined,
"getGlobearthLands": typeof getGlobearthLands === 'function' ? getGlobearthLands : undefined,
"eventDayFor": typeof eventDayFor === 'function' ? eventDayFor : undefined,
"steamWeekFor": typeof steamWeekFor === 'function' ? steamWeekFor : undefined,
"eventNextDays": typeof eventNextDays === 'function' ? eventNextDays : undefined,
"cupNow": typeof cupNow === 'function' ? cupNow : undefined,
"saveFamilyDays": typeof saveFamilyDays === 'function' ? saveFamilyDays : undefined,
"claimEvent": typeof claimEvent === 'function' ? claimEvent : undefined,
"getPetSigns": typeof getPetSigns === 'function' ? getPetSigns : undefined};
} };

const VER = self.STEAM_GS.ver;
const TZ = 'Asia/Bangkok';
const DB_NAME = 'steam-offline';
// grown-up functions: online app only (Setup page) — never run on the device
const ONLINE_ONLY = ['setAdminPin', 'saveSettings', 'removeProfile', 'resetPlayerPin', 'moveHouse', 'savePlayerBirthday', 'setFeedbackStatus', 'getFeedbackList', 'getAdminData', 'saveOfflineKey', 'getOfflineInfo', 'chatAdmin', 'chatAdminSet', 'chatAdminHide'];
// sent to the real server when online (they need Google's internet services)
const FORWARD = ['getWordMeaning', 'checkWord', 'startPoseSession', 'resetPlayerPin',
  'linkHost', 'linkJoin', 'linkHostPoll', 'linkAnswer', 'linkGuestPoll', 'linkRoomSet', 'linkList', 'linkIce',   // 📡 lk-1a: LinkKit mailbox is online-only
  'chatDoor', 'chatOpen', 'chatPeek', 'chatSend', 'chatFlag', 'chatMute',   // 💬 ui-chat2: Family Chat is online-only
  'hereBeat',   // 🟢 fh-1: who is online
  'linkRelay',   // 🌍 st-fix: the other-house relay (lk-1d) lives in the same online cache
  'stationData', 'stationOpen', 'stationJoin', 'stationLeave', 'stationPoll', 'stationVote', 'stationSet'];   // 📺 st-fix 2026-11-27: the TV Game Station room is the ONE online cache too (Aowu: "Script function not found: stationOpen")
// never put in the waiting list (readers that may tidy a tab; the real server does that itself)
const NO_PUSH = /^(get|list|verify|check|is|has)[A-Z]/;
const MSG_NET = '📴 This needs the internet — try again when this device is online.';
const MSG_GUEST = '🧪 This is the guest copy — a grown-up types the family key to use this.';
const MSG_GROWNUP = '⚙️ Grown-up settings work in the online app only.';

/* ---------- tiny SHA-256 (Utilities.computeDigest must be synchronous) ---------- */
const K256 = new Uint32Array([0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
function sha256(str) {
  const msg = new TextEncoder().encode(String(str)), l = msg.length, n = ((l + 9 + 63) >> 6) << 6, b = new Uint8Array(n);
  b.set(msg); b[l] = 0x80; const dv = new DataView(b.buffer); dv.setUint32(n - 4, l * 8 >>> 0); dv.setUint32(n - 8, Math.floor(l / 0x20000000));
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]), w = new Uint32Array(64);
  const r = (x, c) => (x >>> c) | (x << (32 - c));
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) { const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
    let [a, bb, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K256[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
    }
    H[0] += a; H[1] += bb; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
  }
  const out = new Uint8Array(32); const ov = new DataView(out.buffer); for (let i = 0; i < 8; i++) ov.setUint32(i * 4, H[i]); return out;
}
const hex = str => Array.from(sha256(str), x => x.toString(16).padStart(2, '0')).join('');

/* ---------- the on-device "Sheet" (same behaviour as the harness gasmock) ---------- */
let BOOKS = {};            // tab name -> 2D array (Dates stay Dates)
let DIRTY = new Set();     // tabs written during the current call
function makeSpreadsheet() {
  const loose = () => new Proxy(function () {}, { get: (t, k) => k === 'forEach' ? (() => {}) : k === 'filter' ? (() => []) : k === 'then' ? undefined : loose(), apply: () => loose() });
  function range(name, r, c, nr, nc) {
    if (typeof r !== 'number') return loose();          // A1 strings are only used for formatting ('B:C')
    const data = BOOKS[name];
    const chain = new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'then' ? undefined : () => chain) });
    Object.assign(chain, {
      getValues: () => { const out = []; for (let i = 0; i < nr; i++) { const row = data[r - 1 + i] || [], o = []; for (let j = 0; j < nc; j++) o.push(row[c - 1 + j] === undefined ? '' : row[c - 1 + j]); out.push(o); } return out; },
      getValue: () => { const row = data[r - 1] || []; return row[c - 1] === undefined ? '' : row[c - 1]; },
      getDisplayValues: () => chain.getValues().map(row => row.map(v => v instanceof Date ? fmtDate(v, TZ, 'yyyy-MM-dd HH:mm') : String(v))),
      setValues: vals => {
        if (vals.length !== nr || vals.some(v => v.length !== nc)) throw new Error('The number of rows or columns in the data does not match the range.');
        DIRTY.add(name); vals.forEach((v, i) => { data[r - 1 + i] = data[r - 1 + i] || []; v.forEach((x, j) => { data[r - 1 + i][c - 1 + j] = x; }); }); return chain;
      },
      setValue: v => { DIRTY.add(name); data[r - 1] = data[r - 1] || []; data[r - 1][c - 1] = v; return chain; },
      clearContent: () => { DIRTY.add(name); for (let i = 0; i < nr; i++) { const row = data[r - 1 + i]; if (row) for (let j = 0; j < nc; j++) row[c - 1 + j] = ''; } return chain; },
      getRow: () => r, getColumn: () => c, getNumRows: () => nr, getNumColumns: () => nc,
    });
    return chain;
  }
  function sheet(name) {
    const api = {
      _name: name, getName: () => name,
      getLastRow: () => BOOKS[name].length,
      getLastColumn: () => BOOKS[name].reduce((m, r) => Math.max(m, r.length), 0),
      getDataRange: () => range(name, 1, 1, Math.max(BOOKS[name].length, 1), Math.max(api.getLastColumn(), 1)),
      getRange: (r, c, nr, nc) => range(name, r, c, nr || 1, nc || 1),
      appendRow: row => { DIRTY.add(name); BOOKS[name].push(row.slice()); return api; },
      deleteRow: r => { DIRTY.add(name); BOOKS[name].splice(r - 1, 1); return api; },
      deleteRows: (r, n) => { DIRTY.add(name); BOOKS[name].splice(r - 1, n); return api; },
      insertRowAfter: () => api, insertRowsAfter: () => api,
      getMaxRows: () => Math.max(BOOKS[name].length, 1000), getMaxColumns: () => 26,
      setFrozenRows: () => api, autoResizeColumns: () => api,
    };
    return new Proxy(api, { get: (t, k) => (k in t ? t[k] : (k === 'then' ? undefined : loose())) });
  }
  const ss = {
    getSheetByName: n => (BOOKS[n] ? sheet(n) : null),
    insertSheet: n => { BOOKS[n] = BOOKS[n] || []; DIRTY.add(n); return sheet(n); },
    deleteSheet: s => { delete BOOKS[s._name]; DIRTY.add(s._name); },
    getSheets: () => Object.keys(BOOKS).map(sheet),
    getId: () => 'offline', getUrl: () => '', getName: () => 'Games Data Center (on this device)',
  };
  return new Proxy(ss, { get: (t, k) => (k in t ? t[k] : (k === 'then' ? undefined : loose())) });
}

/* ---------- Utilities.formatDate in the script time zone ---------- */
const DTF = {};
function fmtDate(d, tz, f) {
  const z = tz || TZ, fm = DTF[z] || (DTF[z] = new Intl.DateTimeFormat('en-GB', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', weekday: 'short' }));
  const p = {}; fm.formatToParts(new Date(+d)).forEach(x => { p[x.type] = x.value; });
  const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return String(f).replace(/yyyy|yy|MMM|MM|dd|HH|mm|ss|EEE|d|M/g, t => ({ yyyy: p.year, yy: p.year.slice(2), MMM: M[+p.month - 1], MM: p.month, dd: p.day, HH: p.hour === '24' ? '00' : p.hour, mm: p.minute, ss: p.second, EEE: p.weekday, d: String(+p.day), M: String(+p.month) }[t]));
}

/* ---------- Google services as Code.gs sees them on the device ---------- */
const CACHE = {};
function includeText(name) {   // HtmlService.createHtmlOutputFromFile(name).getContent() — the include files (inc/<Name>.js)
  const x = new XMLHttpRequest(); x.open('GET', '../inc/' + encodeURIComponent(name) + '.js', false); x.send();
  if (x.status !== 200 && x.status !== 0) throw new Error('missing file ' + name);
  const t = x.responseText, a = t.indexOf('document.write('), b = t.lastIndexOf(');');
  return JSON.parse(t.slice(a + 15, b));
}
function services(DateC) {
  const ss = makeSpreadsheet();
  const fail = m => () => { throw new Error(m); };
  return {
    SpreadsheetApp: { openById: () => ss, getActiveSpreadsheet: () => ss, ProtectionType: { RANGE: 'RANGE', SHEET: 'SHEET' }, flush() {} },
    HtmlService: {
      createHtmlOutputFromFile: n => ({ getContent: () => includeText(n) }),
      createTemplateFromFile: fail('Pages are already built in the offline app.'),
      createHtmlOutput: h => ({ getContent: () => String(h || '') }),
      XFrameOptionsMode: { ALLOWALL: 'ALLOWALL', DEFAULT: 'DEFAULT' }, SandboxMode: { IFRAME: 'IFRAME' },
    },
    ContentService: { MimeType: { JSON: 'json', TEXT: 'text' }, createTextOutput: s => ({ getContent: () => s, setMimeType() { return this; } }) },
    ScriptApp: { getService: () => ({ getUrl: () => self.location.href.replace(/app\/server\.js.*$/, '') }) },
    CacheService: { getScriptCache: () => ({ get: k => (k in CACHE ? CACHE[k] : null), put: (k, v) => { CACHE[k] = String(v); }, remove: k => { delete CACHE[k]; }, getAll: ks => { const o = {}; ks.forEach(k => { if (k in CACHE) o[k] = CACHE[k]; }); return o; }, putAll: o => Object.assign(CACHE, o) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock() { return true; }, releaseLock() {}, hasLock() { return true; } }), getUserLock() { return this.getScriptLock(); }, getDocumentLock() { return this.getScriptLock(); } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperty() {}, deleteProperty() {}, getProperties: () => ({}) }) },
    UrlFetchApp: { fetch: fail(MSG_NET) },
    DriveApp: { getFileById: fail('Drive is not on this device'), getFolderById: fail('Drive is not on this device') },
    MimeType: { PLAIN_TEXT: 'text/plain', PNG: 'image/png', JPEG: 'image/jpeg' },
    Logger: { log() {} },
    Session: { getScriptTimeZone: () => TZ, getActiveUser: () => ({ getEmail: () => '' }), getEffectiveUser: () => ({ getEmail: () => '' }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'SHA_256' }, Charset: { UTF_8: 'UTF_8' },
      computeDigest: (alg, text) => Array.from(sha256(text), x => x > 127 ? x - 256 : x),
      getUuid: () => crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => ((Math.random() * 16) | 0).toString(16)),
      base64Encode: b => btoa(String.fromCharCode.apply(null, (typeof b === 'string' ? Array.from(new TextEncoder().encode(b)) : b).map(x => x & 255))),
      base64Decode: s => Array.from(atob(s), ch => { const x = ch.charCodeAt(0); return x > 127 ? x - 256 : x; }),
      formatDate: fmtDate, sleep() {},
      newBlob: fail('Pictures are saved in the online app.'),
    },
    console, Date: DateC, __hex: hex,
  };
}
const SERVICE_NAMES = ['SpreadsheetApp', 'HtmlService', 'ContentService', 'ScriptApp', 'CacheService', 'LockService', 'PropertiesService', 'UrlFetchApp', 'DriveApp', 'MimeType', 'Logger', 'Session', 'Utilities', 'console', 'Date', '__hex'];
// A clock fixed at `ms` (replaying a waiting result at the time it was played)
function clockAt(ms) {
  class PlayDate extends Date { constructor(...a) { if (a.length) super(...a); else super(ms); } static now() { return ms; } static [Symbol.hasInstance](x) { return x instanceof Date; } }
  return PlayDate;
}
// One fresh "execution" per call, exactly like Apps Script (every memo starts empty)
function runFn(fn, args, at) {
  if (!/^[A-Za-z][A-Za-z0-9]*$/.test(fn)) throw new Error('client called private function ' + fn);
  const sv = services(at ? clockAt(at) : Date);
  const fns = self.STEAM_GS.make.apply(null, SERVICE_NAMES.map(n => sv[n]));
  if (typeof fns[fn] !== 'function') throw new Error('Script function not found: ' + fn);
  return fns[fn].apply(null, args || []);
}

/* ---------- IndexedDB: tabs, waiting list, meta ---------- */
let DB = null, OPENING = null;
// 🔧 24w: iPhone / WebKit can leave an IndexedDB open hanging on a first load (no success, no error) — poke the database list and ask
// again every 1.2 s (≤ 4 asks, the first one that answers wins). A connection the system closes is dropped, so the next call opens a new one.
function idb() {
  if (DB) return Promise.resolve(DB);
  if (OPENING) return OPENING;
  OPENING = new Promise((res, rej) => {
    let done = false, tries = 0, lastErr = null;
    const win = d => {
      if (done) { try { d.close(); } catch (e) {} return; }
      done = true; DB = d;
      d.onversionchange = () => { try { d.close(); } catch (e) {} if (DB === d) DB = null; };
      d.onclose = () => { if (DB === d) DB = null; };
      try { self.postMessage({ t: 'db' }); } catch (e) {}
      res(d);
    };
    const open = () => {
      tries++;
      let q; try { q = indexedDB.open(DB_NAME, 1); } catch (e) { lastErr = e; return; }
      q.onupgradeneeded = () => { const d = q.result; ['tabs', 'ops', 'meta', 'dead'].forEach(s => { if (!d.objectStoreNames.contains(s)) d.createObjectStore(s); }); };
      q.onsuccess = () => win(q.result);
      q.onerror = () => { lastErr = q.error; if (!done && tries >= 4) { done = true; rej(lastErr); } };
    };
    const again = () => {
      if (done) return;
      if (tries >= 4) { if (lastErr) { done = true; rej(lastErr); } return; }   // still nothing: the page starts a fresh server
      try { if (indexedDB.databases) indexedDB.databases().catch(() => {}); } catch (e) {}
      open(); setTimeout(again, 1200);
    };
    open(); setTimeout(again, 1200);
  });
  OPENING.then(() => { OPENING = null; }, () => { OPENING = null; });
  return OPENING;
}
function tx(stores, mode, fn, again) {
  return idb().then(d => new Promise((res, rej) => {
    let t; try { t = d.transaction(stores, mode); }
    catch (e) { if (DB === d) DB = null; if (!again) return res(tx(stores, mode, fn, true)); return rej(e); }   // 🔧 24w: a closed connection → open a new one once
    let out; t.oncomplete = () => res(out); t.onerror = t.onabort = () => rej(t.error); out = fn(t);
  }));
}
const getAll = store => tx([store], 'readonly', t => { const o = {}; const s = t.objectStore(store); const q = s.openCursor(); q.onsuccess = () => { const c = q.result; if (c) { o[c.key] = c.value; c.continue(); } }; return o; });
let META = {}, OPS = {};
async function load() {
  const [tabs, meta, ops] = await Promise.all([tx(['tabs'], 'readonly', t => { const o = {}; const q = t.objectStore('tabs').openCursor(); q.onsuccess = () => { const c = q.result; if (c) { o[c.key] = c.value; c.continue(); } }; return o; }), Promise.resolve().then(() => getAll('meta')), Promise.resolve().then(() => getAll('ops'))]);
  // getAll above returns via oncomplete — values are filled when the promise resolves
  META = meta || {}; OPS = ops || {};
  if (!META.device) { META.device = Math.random().toString(16).slice(2, 10) + '-' + deviceKind(); await putMeta(); }
  if (!Object.keys(tabs).length) await seedGuest(); else BOOKS = tabs;
}
function deviceKind() { const u = (self.navigator && navigator.userAgent) || ''; return /iPad|Macintosh.*Mobile/.test(u) ? 'iPad' : /iPhone/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : 'Computer'; }
function putMeta() { return tx(['meta'], 'readwrite', t => { const s = t.objectStore('meta'); Object.keys(META).forEach(k => s.put(META[k], k)); }); }
function saveTabs(names, extra) {
  return tx(['tabs', 'ops', 'meta'], 'readwrite', t => {
    const s = t.objectStore('tabs');
    names.forEach(n => { if (BOOKS[n]) s.put(BOOKS[n], n); else s.delete(n); });
    if (extra) extra(t);
  });
}
function replaceAllTabs(extra) {
  return tx(['tabs', 'ops', 'meta'], 'readwrite', t => {
    const s = t.objectStore('tabs'); s.clear(); Object.keys(BOOKS).forEach(n => s.put(BOOKS[n], n));
    if (extra) extra(t);
  });
}

/* ---------- 🧪 guest copy: a tiny made-up family, nothing synced ---------- */
const GUEST_NAMES = ['Waffle Wizard', 'Rocket Raccoon Kid', 'Captain Noodle', 'Pixel Panda', 'Disco Dino', 'Bubble Bot', 'Mango Comet', 'Turbo Turtle', 'Jelly Jet', 'Star Sprout', 'Lava Llama', 'Robo Pickle'];
async function seedGuest() {
  const r = await fetch('../guest.json'); const g = decodeTabs(await r.json());
  const pick = GUEST_NAMES.slice().sort(() => Math.random() - 0.5).slice(0, 3), ages = ['4-5', '6-7', '8-9'];
  const prof = g.Profiles; const h = prof[0]; const iN = h.indexOf('Name'), iA = h.indexOf('Age'), iC = h.indexOf('CreatedDate'), iX = h.indexOf('Active');
  g.Profiles = [h].concat(pick.map((n, i) => { const row = h.map(() => ''); row[iN] = n; if (iA >= 0) row[iA] = ages[i]; if (iC >= 0) row[iC] = new Date(); if (iX >= 0) row[iX] = true; return row; }));
  BOOKS = g; META.mode = 'guest'; META.guestAt = Date.now();
  await replaceAllTabs(t => { const m = t.objectStore('meta'); Object.keys(META).forEach(k => m.put(META[k], k)); });
}
function decodeTabs(o) {
  const out = {}; const dv = v => (v && typeof v === 'object' && '$d' in v) ? new Date(v.$d) : v;
  Object.keys(o.tabs || o).forEach(n => { out[n] = (o.tabs || o)[n].map(r => r.map(dv)); });
  return out;
}

/* ---------- calls from the page ---------- */
let QUEUE = Promise.resolve();
const isFamily = () => META.mode === 'family' && META.key && META.execUrl;
let NET = true;   // the page tells us when the device goes on / off line
const online = () => NET && (self.navigator ? navigator.onLine !== false : true);
function plain(x) { return x === undefined ? null : JSON.parse(JSON.stringify(x)); }
async function handleCall(fn, args) {
  if (FORWARD.indexOf(fn) >= 0) {
    if (!isFamily()) throw new Error(META.mode === 'family' ? MSG_NET : MSG_GUEST);
    if (!online()) throw new Error(MSG_NET);
    const r = await api({ op: 'call', fn, args });
    if (fn === 'resetPlayerPin') setTimeout(() => sync('after ' + fn), 500);
    return r.result;
  }
  if (ONLINE_ONLY.indexOf(fn) >= 0) throw new Error(MSG_GROWNUP);
  DIRTY = new Set();
  let res;
  try { res = plain(runFn(fn, args)); }
  catch (e) { if (DIRTY.size) await reloadTabs([...DIRTY]); throw e; }   // a failed call leaves no half-written rows
  const changed = [...DIRTY];
  if (changed.length) {
    const op = (!NO_PUSH.test(fn) && META.mode === 'family' && META.lastPull) ? { id: META.device + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7), fn, args: plain(args) || [], at: Date.now(), ver: VER } : null;
    await saveTabs(changed, op ? t => { t.objectStore('ops').put(op, op.id); } : null);
    if (op) { OPS[op.id] = op; status(); syncSoon(); }
  }
  return res;
}
async function reloadTabs(names) { const all = await tx(['tabs'], 'readonly', t => { const o = {}; const q = t.objectStore('tabs').openCursor(); q.onsuccess = () => { const c = q.result; if (c) { o[c.key] = c.value; c.continue(); } }; return o; }); names.forEach(n => { if (all[n]) BOOKS[n] = all[n]; else delete BOOKS[n]; }); }

/* ---------- 🔄 sync with the real Google Sheet (OfflineSync.gs) ---------- */
let SYNCING = false, LAST_ERR = '', SYNC_T = 0;
// 💬 fb-ph1: every request to the family Sheet has a time limit — a phone network that stalls (no answer, no error) used to hold the
// sync for ever (and, for a tapped sync or an online-only call, every game call queued behind it: Tell us showed "Still waiting…").
const API_MS = { call: 25000, push: 60000, snapshot: 60000 };
async function api(body) {
  const ac = typeof AbortController === 'function' ? new AbortController() : null;
  const t = ac ? setTimeout(() => ac.abort(), API_MS[body.op] || 30000) : 0;
  let r, j;
  try { r = await fetch(META.execUrl, { method: 'POST', body: JSON.stringify(Object.assign({ api: 'offline', key: META.key, device: META.device, ver: VER }, body)), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', cache: 'no-store', signal: ac ? ac.signal : undefined }); j = await r.json(); }
  catch (e) { if (e && e.name === 'AbortError') throw new TypeError('the family Sheet took too long'); throw e; }   // TypeError = "no internet" (not a problem to show)
  finally { clearTimeout(t); }
  if (!j || !j.ok) { const e = new Error((j && (j.message || j.error)) || 'The family Sheet did not answer'); e.code = j && j.error; throw e; }
  return j;
}
function syncSoon(ms) { clearTimeout(SYNC_T); SYNC_T = setTimeout(() => sync('soon'), ms == null ? 3000 : ms); }
async function sync(why) {
  if (SYNCING || !isFamily() || !online()) { status(); return false; }
  SYNCING = true; status();
  try {
    const pending = Object.values(OPS).sort((a, b) => a.at - b.at);
    if (pending.length) {
      const r = await api({ op: 'push', ops: pending.slice(0, 200) });
      const done = r.done || [], failed = r.failed || [];
      await tx(['ops', 'dead'], 'readwrite', t => {
        done.forEach(id => { t.objectStore('ops').delete(id); delete OPS[id]; });
        failed.forEach(f => { const op = OPS[f.id]; if (op) { op.err = f.error; t.objectStore('dead').put(op, op.id); t.objectStore('ops').delete(f.id); delete OPS[f.id]; } });
      });
    }
    const snap = await api({ op: 'snapshot' });
    BOOKS = decodeTabs(snap);
    // results played while we were syncing are not on the Sheet yet: play them again on top of the fresh copy
    const left = Object.values(OPS).sort((a, b) => a.at - b.at);
    left.forEach(op => { try { DIRTY = new Set(); runFn(op.fn, op.args, op.at); } catch (e) { /* stays in the list; the server decides */ } });
    META.lastPull = Date.now(); META.sheetAt = snap.at || ''; LAST_ERR = '';
    await replaceAllTabs(t => { const m = t.objectStore('meta'); Object.keys(META).forEach(k => m.put(META[k], k)); });
    if (Object.keys(OPS).length) syncSoon(1500);
    return true;
  } catch (e) {
    LAST_ERR = e.code === 'key' ? 'key' : (e instanceof TypeError ? '' : String(e.message || e));   // no internet ≠ a problem
    if (e.code === 'key') { META.keyBad = true; putMeta(); }
    return false;
  } finally { SYNCING = false; status(); }
}

/* ---------- 🔑 family key: unlocks the family's Sheet on this device ---------- */
function b64(s) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
const normKey = k => String(k || '').trim().toLowerCase().replace(/\s+/g, ' ');
async function openLink(key) {
  let L; try { const r = await fetch('../link.json', { cache: 'no-cache' }); if (!r.ok) throw 0; L = await r.json(); } catch (e) { throw new Error('🔧 The family key is not set up yet — a grown-up turns it on in ⚙️ Setup → 📲 Offline app (online app).'); }
  if (!L || !L.ct) throw new Error('🔧 The family key is not set up yet — a grown-up turns it on in ⚙️ Setup → 📲 Offline app (online app).');
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(normKey(key)), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(L.salt), iterations: L.iter || 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  let txt; try { txt = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(L.iv) }, k, b64(L.ct))); } catch (e) { throw new Error('🔑 That family key is not right — check the words and try again.'); }
  return JSON.parse(txt);
}
async function link(key) {
  const info = await openLink(key);
  const was = META.mode;
  META.key = normKey(key); META.execUrl = info.u; META.mode = 'family'; META.keyBad = false; META.linkedAt = Date.now();
  await putMeta();
  if (was !== 'family') {   // the guest players / results stay out of the family Sheet
    OPS = {}; await tx(['ops'], 'readwrite', t => { t.objectStore('ops').clear(); });
  }
  const ok = await sync('link');
  return { ok: true, pulled: ok, error: ok ? '' : LAST_ERR };
}
async function unlink() {
  for (let i = 0; SYNCING && i < 150; i++) await new Promise(r => setTimeout(r, 400));   // 💬 fb-ph1: a tapped sync runs outside the call line — let it finish first
  META = { device: META.device }; OPS = {};
  await tx(['meta', 'ops', 'tabs'], 'readwrite', t => { t.objectStore('meta').clear(); t.objectStore('ops').clear(); t.objectStore('tabs').clear(); });
  await putMeta(); await seedGuest(); return { ok: true };
}

/* ---------- talking to the page ---------- */
function status() {
  if (!LOADED) return;
  self.postMessage({ t: 'status', s: { mode: META.mode || 'guest', pending: Object.keys(OPS).length, syncing: SYNCING, online: online(), lastPull: META.lastPull || 0, error: LAST_ERR, keyBad: !!META.keyBad, ver: VER, device: META.device, linked: !!isFamily() } });
}
let LOADED = false;   // 🔧 24w: no status before the Sheet is loaded (an early one said "🧪 Guest copy" on a family device)
const READY = load().then(() => { LOADED = true; self.postMessage({ t: 'ready' }); status(); if (isFamily()) syncSoon(META.lastPull && Date.now() - META.lastPull < 120000 && !Object.keys(OPS).length ? 60000 : 1200); });
self.addEventListener('online', () => { status(); syncSoon(800); });
self.addEventListener('offline', () => status());
self.onmessage = e => {
  const m = e.data || {};
  if (m.t === 'call' && FORWARD.indexOf(m.fn) >= 0) {   // 💬 fb-ph1: online-only calls wait for the internet, never in front of the game's own calls
    READY.then(() => handleCall(m.fn, m.args))
      .then(res => self.postMessage({ t: 'res', id: m.id, ok: true, res }), err => self.postMessage({ t: 'res', id: m.id, ok: false, error: String((err && err.message) || err) }));
  } else if (m.t === 'call') {
    QUEUE = QUEUE.then(() => READY).then(() => handleCall(m.fn, m.args))
      .then(res => self.postMessage({ t: 'res', id: m.id, ok: true, res }), err => self.postMessage({ t: 'res', id: m.id, ok: false, error: String((err && err.message) || err) }));
  } else if (m.t === 'net') { status(); if (m.online) syncSoon(800); }
  else if (m.t === 'sync') { READY.then(() => sync('tap')).then(ok => self.postMessage({ t: 'res', id: m.id, ok: true, res: ok })); }   // 💬 fb-ph1: like syncSoon, outside the call line (a slow Sheet never holds a tap)
  else if (m.t === 'link') { QUEUE = QUEUE.then(() => READY).then(() => link(m.key)).then(res => self.postMessage({ t: 'res', id: m.id, ok: true, res }), err => self.postMessage({ t: 'res', id: m.id, ok: false, error: String(err.message || err) })); }
  else if (m.t === 'unlink') { QUEUE = QUEUE.then(() => READY).then(unlink).then(res => self.postMessage({ t: 'res', id: m.id, ok: true, res })); }
  else if (m.t === 'debug') { QUEUE = QUEUE.then(() => READY).then(() => self.postMessage({ t: 'res', id: m.id, ok: true, res: { meta: Object.assign({}, META, { key: META.key ? '***' : '' }), ops: Object.values(OPS), tabs: Object.keys(BOOKS).reduce((o, k) => { o[k] = BOOKS[k].length; return o; }, {}) } })); }
  else if (m.t === 'rows') { QUEUE = QUEUE.then(() => READY).then(() => self.postMessage({ t: 'res', id: m.id, ok: true, res: JSON.parse(JSON.stringify(BOOKS[m.tab] || [])) })); }
  else if (m.t === 'status') status();
};
