"""Draw an original axonometric neighbourhood in plan coordinates."""
s=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 610 340" fill="#f4f8ff" stroke="#174ed3" stroke-width=".95" stroke-linejoin="round"><defs><pattern id="h" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke-width=".5"/></pattern></defs>']
def xy(x,y,z):return f'{303+.92*(x-y):.2f},{103+.399*(x+y)-z:.2f}'
def face(*pts,c=None,style=''):
 s.append('<path '+('fill="'+c+'" ' if c else '')+style+' d="M'+'L'.join(xy(*p) for p in pts)+('Z' if len(pts)>2 else '')+'"/>')
def box(x,y,w,d,h,z=0,top='#fff',side='#d6e5ff'):
 a,b=x+w,y+d;t=z+h
 face((x,b,z),(a,b,z),(a,b,t),(x,b,t))
 face((a,y,z),(a,b,z),(a,b,t),(a,y,t),c=side)
 face((x,y,t),(a,y,t),(a,b,t),(x,b,t),c=top)
def tower(x,y,w,d,n):
 a,b=x+w,y+d
 face((x,b,0),(a,b,0),(a+42,b-24,0),(a+42,y-24,0),(a,y,0),c='#c7dbff',style='stroke="none"')
 box(x,y,w,d,0)
 for j in range(n):
  box(x,y,w,d,15,j*15)
  z=15*j+2
  for i in range(4,a-x-6,12):
   face((x+i,b,z),(x+i+7,b,z),(x+i+7,b,z+10),(x+i,b,z+10),c='#2a5ee0' if (i+j)%5==0 else '#dceaff')
  for i in range(4,b-y-6,11):
   face((a,y+i,z),(a,y+i+7,z),(a,y+i+7,z+10),(a,y+i,z+10),c='#5784e9')
  if j:face((x,b,z-2),(a,b,z-2),(a,y,z-2),c="none")
 box(x+6,y+6,w-12,d-12,1,15*n,top='url(#h)')
 box(x+12,y+10,w/3,d/3,7,15*n+1)
def house(x,y):
 a,b=x+32,y+49
 box(x,y,32,49,26)
 face((x,b,26),(x+16,b,43),(a,b,26))
 face((x+16,y,43),(x+16,b,43),(a,b,26),(a,y,26),c='#245ce0')
 for i in [5,19]:face((x+i,b,0),(x+i+8,b,0),(x+i+8,b,17),(x+i,b,17),c='#accaff')
def tree(x,y):
 face((x,y,0),(x,y,21))
 u,v=xy(x,y,21).split(',')
 s.append(f'<ellipse cx="{u}" cy="{v}" rx="6" ry="12"/><ellipse cx="{u}" cy="{v}" rx="6" ry="12" fill="url(#h)"/>')
s.append('<g opacity=".3" stroke-width=".6">')
for i in range(-140,520,32):
 face((i,-100,0),(i,540,0));face((-100,i,0),(540,i,0))
s.append('</g>')
for x,w in [(8,148),(186,97)]:
 for y,d in [(9,116),(156,128)]:box(x,y,w,d,4,-4)
for x in range(10,300,19):face((x,140,0),(x+10,140,0),style='stroke-dasharray="5 2"')
for y in range(10,300,19):face((170,y,0),(170,y+10,0))
for i in range(3):house(17+i*42,38)
for x in range(23,155,26):tree(x,110)
tower(204,22,61,70,5)
for y in range(31,117,22):tree(274,y)
tower(26,172,60,53,4)
tower(92,168,50,61,9)
for x in range(13,154,24):tree(x,265)
tower(197,171,72,53,3)
for i in range(2):house(198+i*38,229)
for y in range(166,287,23):tree(277,y)
s.append('<g fill="none" stroke="#1249ce" stroke-width="1.35">')
for x in [405,415]:s.append(f'<path d="M{x} 105V26"/>')
for j in range(7):s.append(f'<path d="M405 {27+11*j}l10 11h-10l10 -11"/>')
s.append('<path d="M269 24H455V32H269ZM301 24L410 4L450 24M410 4V25M393 25L410 4L424 24"/><path fill="#1851da" d="M434 32h22v13h-22zM399 32h17v11h-17z"/>')
for j in range(15):s.append(f'<path d="M{270+j*12} 32l6 -8 6 8"/>')
s.append('<path d="M295 32v36l4 6l4 -6V32M299 74v6q-5 5 -6 -1" stroke="#fa5938" stroke-width="2"/></g></svg>')
open('block.svg','w').write(''.join(s))
