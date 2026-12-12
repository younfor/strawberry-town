chars.push(...extra)
const mono={'发':'法的四声','背':'贝','少':'少','只':'知','长':'常','觉':'叫','乐':'月','地':'弟','数':'树','种':'肿','还':'孩','兴':'姓','漂':'票','转':'赚','行':'形','重':'众','谁':'谁','什':'神','为':'位','着':'着','都':'兜','结':'节','得':'得','应':'英','降':'降','切':'切','藏':'藏','圈':'圈','子':'紫','答':'达','教':'叫'}
extra.forEach(([c,py,img,w],i)=>{
let sayAs=mono[c]||c
voices['z'+(i+24)]=('发着得了吗啦呢吧卜们的么啊呀'.includes(c)? '找一找，'+w+'，'+(w.endsWith(c)?'最后':'第一')+'个字。':w+'的'+sayAs+'。')
})
const moreWords=[['carrot','胡萝卜','f1'],['strawberry','草莓','f4'],['corn','玉米','f7'],['tomato','番茄','f8'],['pumpkin','南瓜','f10'],['grapes','葡萄','f15'],['water','水','💧'],['orange','橙子','🍊'],['pear','梨','🍐'],['peach','桃子','🍑'],['green','绿色','🟢'],['yellow','黄色','🟡'],['pink','粉色','🩷'],['purple','紫色','🟣'],['black','黑色','⚫️'],['white','白色','⚪️'],['bird','小鸟','🐦'],['bear','熊','🐻'],['duck','鸭子','🦆'],['pig','小猪','🐷'],['cow','奶牛','🐮'],['monkey','猴子','🐵'],['horse','马','🐴'],['sheep','绵羊','🐑'],['panda','熊猫','🐼'],['tiger','老虎','🐯'],['eye','眼睛','👁️'],['ear','耳朵','👂'],['hand','手','✋'],['nose','鼻子','👃'],['mouth','嘴巴','👄'],['foot','脚','🦶'],['dress','连衣裙','👗'],['shoe','鞋','👟'],['bag','包','👜'],['car','汽车','🚗'],['bus','公交车','🚌'],['train','火车','🚂'],['flower','花','🌷'],['tree','树','🌳']]
words.push(...moreWords)
words.forEach(([w],i)=>voices['w'+i]=[w+'.'])
const phrases=['An apple, please!','Milk, please!','An egg, please!','I like cake!','Look at the sun!','Hello, cat!','Hello, dog!','I see a fish!','Rice, please!','It is red!','It is blue!','My hat!','A star!','Look at the moon!','Bread, please!','A banana, please!','Hello, rabbit!','My book!','My ball!','A sunflower!','A carrot!','A strawberry!','I like corn!','A tomato!','A pumpkin!','I like grapes!','Water, please!','An orange!','A pear!','A peach!']
words.forEach(([w],i)=>voices['s'+i]=[phrases[i]||(i<36?'It is '+w+'!':i<46?'I see a '+w+'!':i<55?'My '+w+'!':'I see a '+w+'!')])
Object.assign(voices,{repeat:'跟着说一遍吧！',tryAgain:'再听一听，看哪张图和声音是一对好朋友。',show:'点图片，听一听。再跟着说一遍吧！',read:'点一下字卡，听一听，认一认。',follow:'听一听，点一点，找出这个字母。',ricecook:'小兔来吃饭啦！一起玩变字魔术吧！',albumEnd:'拍好啦！现在，帮小兔找三颗星星吧。',mixDone:'好啦！',qgate:'答对三题，就可以打开下一间小屋啦！'})
Object.assign(voices,{next4:'太棒啦！冰淇淋车开张啦！',cone:'来做冰淇淋！选个蛋筒，或者小杯子吧。',scoops:'喜欢什么口味？挖三球冰淇淋吧！',sauce:'选一种甜甜的酱，淋在上面。',topping:'最后，加点糖，或者放上喜欢的水果吧。',iced:'做好啦，带去小兔的生日派对吧！',icecream:['Ice cream!'],please:['Ice cream, please!'],gate4:'蛋糕做好啦。找齐三颗星，去做冰淇淋吧！',foodDone:'送给小兔吧！'})
