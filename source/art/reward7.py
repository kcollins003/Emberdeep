# Stage 7 "Reward": cut every sheet 116 to 127 that is in art/raw/ (any missing sheet is skipped) and rebuild the atlases and scenes.
# Run from the game folder: python3 art/reward7.py     Cut cells go to art/cut7/ (PNG, not embedded); atlases and scenes to art/scene/.
import os, subprocess, sys
R = 'art/raw/'; OUT = 'art/cut7'; os.makedirs(OUT, exist_ok=True)
run = lambda *c: subprocess.run([sys.executable] + [str(x) for x in c], check=True)
have = lambda f: os.path.exists(R + f) or print('skip', f, '(not painted yet)')
B = 'b_fury,b_vigor,b_haste,b_focus,b_edge,b_ward,b_thirst,b_fortune,b_well,b_spark,b_glass,b_reckless,b_hunger,b_ember,st_pyre,st_grave,st_fool,st_blood,st_night,st_archon'
W = 'r_ember,r_widow,r_storm,r_grave,r_skull,r_reach,r_briar,r_echo,r_reaper,r_cyclone,r_frenzy,r_assassin,r_split,r_arcloop,r_legion,r_sacrifice,r_emberpact,r_echoroll,r_shatterfang,r_splitfire'
A = 'r_gravecleaver,r_stormlash,r_frostheart,r_wind,r_crown,r_thirst,r_gravity,r_juggernaut,r_recall,r_caltrops,r_icebound,r_starfall,r_soulbond,r_overseer,r_rimequake,r_bonefall,r_cinderwhirl,r_starwolf,r_emberstep,r_thornhide'
J = 'r_second,r_leechking,r_avarice,r_banner,r_bloodprice,r_orbit,r_deathmark,r_spellblade,r_manashield,r_alpha,r_souls,r_warhorn,r_conductor,r_lastbreath,r_collar,r_cinderflask,r_glassember,cx_W,cx_A,cx_J'
F = 'f_ysolde,f_orrin,f_keeper,f_pell,f_tam,f_wren,f_odo,f_wright,f_lich,f_smithking,f_brood,f_pitlord,f_boneking,f_smith,f_trader,f_gambler'
T = 'tr_crown,tr_fang,tr_phylactery,tr_horn,tr_lantern,tr_flame,tr_pages,tr_candles,tr_sparks,tr_skulls,tr_depth,tr_laurel,tr_legend,tr_regalia,tr_hammer,tr_gem,tr_hunt,tr_vault,tr_rift,tr_hc'
# grid overrides when a painted sheet came out with another grid (filled in from PAINT7-NOTES.md if needed)
GRID = {}
for f, names in [('116-boons.png', B), ('118-relics-w.png', W), ('119-relics-a.png', A), ('120-relics-j.png', J)]:
    if have(f): run('art/cells7.py', R + f, GRID.get(f, '4x5'), names, OUT, 'center', 128, '--solid')
run('art/atlas7.py', 'icons', 96, 10, ','.join([B, W, A, J]))
if have('121-faces.png'): run('art/cells7.py', R + '121-faces.png', GRID.get('121-faces.png', '4x4'), F, OUT, 'center', 192, '--solid')
run('art/atlas7.py', 'faces', 144, 4, F)
if have('124-trophies.png'): run('art/cells7.py', R + '124-trophies.png', GRID.get('124-trophies.png', '4x5'), T, OUT, 'bottom', 160)
run('art/atlas7.py', 'trophies', 128, 5, T)
if have('117-death.png'): run('art/scene.py', R + '117-death.png', 'death', 720, '--q', 76)
if have('122-victory.png'): run('art/scene.py', R + '122-victory.png', 'end', 800, '--card', '--dark', 0.5)
if have('123-hall.png'): run('art/scene.py', R + '123-hall.png', 'hall', 720, '--q', 76)
for n, e in [(125, 'kindle'), (126, 'carry'), (127, 'keep')]:
    f = '%d-end-%s.png' % (n, e)
    if have(f): run('art/scene.py', R + f, 'end_' + e, 800, '--card', '--dark', 0.5)
