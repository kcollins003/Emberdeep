import sys
from PIL import Image
names=sys.argv[2].split(','); ims=[Image.open(f'/home/claude/game/art/out/{n}.png') for n in names]
w=max(i.width for i in ims); S=Image.new('RGBA',(w*2, sum(i.height for i in ims)*2),(40,34,30,255)); y=0
for im in ims: S.alpha_composite(im.resize((im.width*2,im.height*2),Image.NEAREST),(0,y)); y+=im.height*2
if S.height>1900: S=S.resize((S.width*1900//S.height,1900))
S.save(sys.argv[1])
