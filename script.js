// 2023/11/19_03:30 最終更新
let scene = 0; // 0:メイン,1:ゲーム
let keyDownTime = 0; // キーを押した時間
let keyUpTime = 0; // キーを離した時間
let TuuTime = 150; // ツーのミリ秒数
let BlankTime = 300; // 変換までのミリ秒数
let isSpaceKeyDown = false; // スペースキーを押しているか
let lang = 'A'; // 入力方式
let morseString = ''; // モールス信号を格納
let letterString = ''; // 辞書で変換した結果
let DisplayString = ''; // 処理の対象の文字列
let mainString = ''; // 表示するもじ
let DisplayLetter = "<br>"; // 表示する文字列
let tableString = ''; // 表に表示する文字列
let gameString = '';
let NoticeDisplay = '<br>'; // お知らせの文字列
let changeTimer; // 変換する関数のid
Notice.innerHTML = NoticeDisplay; // 今お知らせに表示している文字

let ku = 0;
let mojisu = [0,0,0,0,0];
let nowMoji = 0;
let hyakunin_M = ['','','','',''];
let issyu_ok_M = ['','','','',''];
let issyu_M = ['','','','','',''];
let isGameclear = false;
let gameStartTime = 0;
let gameClearTime = 0;

// オーディオコンテキストの作成
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
let oscillator; // オシレーターを格納するための変数


// モールス信号と英語大文字のマッピング
const EnglishMap = {'.-': 'A', '-...': 'B', '-.-.': 'C', '-..': 'D', '.': 'E',
  '..-.': 'F', '--.': 'G', '....': 'H', '..': 'I', '.---': 'J', '-.-': 'K', '.-..': 'L',
  '--': 'M', '-.': 'N', '---': 'O', '.--.': 'P', '--.-': 'Q', '.-.': 'R', '...': 'S',
  '-': 'T', '..-': 'U', '...-': 'V', '.--': 'W', '-..-': 'X', '-.--': 'Y', '--..': 'Z',
  '-----': '0', '.----': '1', '..---': '2', '...--': '3', '....-': '4',
  '.....': '5', '-....': '6', '--...': '7', '---..': '8', '----.': '9',
  '..-..-': '!'/* (exclamation markだからEX→これだと"ゐ"と被るのでEEXにした) */,'......': '削除', '.....-': '全消去', '....--': '入力方式切替'/* (switchだからSW) */,
  '--.--.': 'ゲームモード切替'/* (gameだからGG) */, '--------': ''
};
// モールス信号と英語小文字のマッピング
const englishMap = {'.-': 'a', '-...': 'b', '-.-.': 'c', '-..': 'd', '.': 'e',
  '..-.': 'f', '--.': 'g', '....': 'h', '..': 'i', '.---': 'j', '-.-': 'k', '.-..': 'l',
  '--': 'm', '-.': 'n', '---': 'o', '.--.': 'p', '--.-': 'q', '.-.': 'r', '...': 's',
  '-': 't', '..-': 'u', '...-': 'v', '.--': 'w', '-..-': 'x', '-.--': 'y', '--..': 'z',
  '-----': '0', '.----': '1', '..---': '2', '...--': '3', '....-': '4',
  '.....': '5', '-....': '6', '--...': '7', '---..': '8', '----.': '9',
  '..-..-': '!','......': '削除', '.....-': '全消去', '....--': '入力方式切替',
  '--.--.': 'ゲームモード切替', '--------': ''
};
// モールス信号とひらがなのマッピング
const JapaneseMap = {'--.--': 'あ', '.-': 'い', '..-': 'う', '-.---': 'え', '.-...': 'お',
  '.-..': 'か', '-.-..': 'き', '...-': 'く', '-.--': 'け', '----': 'こ',
  '-.-.-': 'さ', '--.-.': 'し', '---.-': 'す', '.---.': 'せ', '---.': 'そ',
  '-.': 'た', '..-.': 'ち', '.--.': 'つ', '.-.--': 'て', '..-..': 'と',
  '.-.': 'な', '-.-.': 'に', '....': 'ぬ', '--.-': 'ね', '..--': 'の',
  '-...': 'は', '--..-': 'ひ', '--..': 'ふ', '.': 'へ', '-..': 'ほ',
  '-..-': 'ま', '..-.-': 'み', '-': 'む', '-...-': 'め', '-..-.': 'も',
  '.--': 'や', '.-..-': 'ゐ', '-..--': 'ゆ', '.--..': 'ゑ', '--': 'よ',
  '...': 'ら', '--.': 'り', '-.--.': 'る', '---': 'れ', '.-.-': 'ろ',
  '-.-': 'わ', '.---': 'を', '.-.-.': 'ん',
  '-----': '0', '.----': '1', '..---': '2', '...--': '3', '....-': '4',
  '.....': '5', '-....': '6', '--...': '7', '---..': '8', '----.': '9',
  '..-..-': '！','......': '削除', '.....-': '全消去', '....--': '入力方式切替',
  '--.--.': 'ゲームモード切替',  '..': '濁点', '..--.': '半濁点', '--------': ''
};
// モールス信号とカタカナのマッピング
const japaneseMap = {'--.--': 'ア', '.-': 'イ', '..-': 'ウ', '-.---': 'エ', '.-...': 'オ',
  '.-..': 'カ', '-.-..': 'キ', '...-': 'ク', '-.--': 'ケ', '----': 'コ',
  '-.-.-': 'サ', '--.-.': 'シ', '---.-': 'ス', '.---.': 'セ', '---.': 'ソ',
  '-.': 'タ', '..-.': 'チ', '.--.': 'ツ', '.-.--': 'テ', '..-..': 'ト',
  '.-.': 'ナ', '-.-.': 'ニ', '....': 'ヌ', '--.-': 'ネ', '..--': 'ノ',
  '-...': 'ハ', '--..-': 'ヒ', '--..': 'フ', '.': 'ヘ', '-..': 'ホ',
  '-..-': 'マ', '..-.-': 'ミ', '-': 'ム', '-...-': 'メ', '-..-.': 'モ',
  '.--': 'ヤ', '.-..-': 'ヰ', '-..--': 'ユ', '.--..': 'ヱ', '--': 'ヨ',
  '...': 'ラ', '--.': 'リ', '-.--.': 'ル', '---': 'レ', '.-.-': 'ロ',
  '-.-': 'ワ', '.---': 'ヲ', '.-.-.': 'ン',
  '-----': '0', '.----': '1', '..---': '2', '...--': '3', '....-': '4',
  '.....': '5', '-....': '6', '--...': '7', '---..': '8', '----.': '9',
  '..-..-': '！', '......': '削除', '.....-': '全消去', '....--': '入力方式切替',
  '--.--.': 'ゲームモード切替', '..': '濁点', '..--.': '半濁点', '--------': ''
};
// 濁点で置き換える文字のマッピング
const DakuMap = {'う': 'ゔ','ゔ': 'う',
  'か': 'が','が': 'か','き': 'ぎ','ぎ': 'き','く': 'ぐ','ぐ': 'く','け': 'げ','げ': 'け','こ': 'ご','ご': 'こ',
  'さ': 'ざ','ざ': 'さ','し': 'じ','じ': 'し','す': 'ず','ず': 'す','せ': 'ぜ','ぜ': 'せ','そ': 'ぞ','ぞ': 'そ',
  'た': 'だ','だ': 'た','ち': 'ぢ','ぢ': 'ち','つ': 'づ','づ': 'つ','て': 'で','で': 'て','と': 'ど','ど': 'と',
  'は': 'ば','ば': 'は','ひ': 'び','び': 'ひ','ふ': 'ぶ','ぶ': 'ふ','へ': 'べ','べ': 'へ','ほ': 'ぼ','ぼ': 'ほ',
  'ぅ': 'ゔ','っ': 'づ','ぱ': 'ば','ぴ': 'び','ぷ': 'ぶ','ぺ': 'べ','ぽ': 'ぼ',

  'ウ': 'ヴ','ヴ': 'ウ',
  'カ': 'ガ','ガ': 'カ','キ': 'ギ','ギ': 'キ','ク': 'グ','グ': 'ク','ケ': 'ゲ','ゲ': 'ケ','コ': 'ゴ','ゴ': 'コ',
  'サ': 'ザ','ザ': 'サ','シ': 'ジ','ジ': 'シ','ス': 'ズ','ズ': 'ス','セ': 'ゼ','ゼ': 'セ','ソ': 'ゾ','ゾ': 'ソ',
  'タ': 'ダ','ダ': 'タ','チ': 'ヂ','ヂ': 'チ','ツ': 'ヅ','ヅ': 'ツ','テ': 'デ','デ': 'テ','ト': 'ド','ド': 'ト',
  'ハ': 'バ','バ': 'ハ','ヒ': 'ビ','ビ': 'ヒ','フ': 'ブ','ブ': 'フ','ヘ': 'ベ','ベ': 'ヘ','ホ': 'ボ','ボ': 'ホ',
  'ゥ': 'ヴ','ッ': 'ヅ','パ': 'バ','ピ': 'ビ','プ': 'ブ','ペ': 'ベ','ポ': 'ボ'
};
// 半濁点で置き換える文字(小文字を含む)のマッピング
const HandakuMap = {'あ': 'ぁ','ぁ': 'あ','い': 'ぃ','ぃ': 'い','う': 'ぅ','ぅ': 'う','え': 'ぇ','ぇ': 'え','お': 'ぉ','ぉ': 'お',
  'つ': 'っ','っ': 'つ','や': 'ゃ','ゃ': 'や','ゆ': 'ゅ','ゅ': 'ゆ','よ': 'ょ','ょ': 'よ','わ': 'ゎ','ゎ': 'わ',
  'は': 'ぱ','ぱ': 'は','ひ': 'ぴ','ぴ': 'ひ','ふ': 'ぷ','ぷ': 'ふ','へ': 'ぺ','ぺ': 'へ','ほ': 'ぽ','ぽ': 'ほ',
  'ゔ': 'ぅ','づ': 'っ','ば': 'ぱ','び': 'ぴ','ぶ': 'ぷ','べ': 'ぺ','ぼ': 'ぽ',

  'ア': 'ァ','ァ': 'ア','イ': 'ィ','ィ': 'イ','ウ': 'ゥ','ゥ': 'ウ','エ': 'ェ','ェ': 'エ','オ': 'ォ','ォ': 'オ',
  'ツ': 'ッ','ッ': 'ツ','ヤ': 'ャ','ャ': 'ヤ','ユ': 'ュ','ュ': 'ユ','ヨ': 'ョ','ョ': 'ヨ','ワ': 'ヮ','ヮ': 'ワ',
  'ハ': 'パ','パ': 'ハ','ヒ': 'ピ','ピ': 'ヒ','フ': 'プ','プ': 'フ','ヘ': 'ペ','ペ': 'ヘ','ホ': 'ポ','ポ': 'ホ',
  'ヴ': 'ゥ','ヅ': 'ッ','バ': 'パ','ビ': 'ピ','ブ': 'プ','ベ': 'ペ','ボ': 'ポ'
};

// 百人一首のマッピング
const hyakunin = [['あきのたの','かりほのいほの','とまをあらみ','わがころもでは','つゆにぬれつつ'],
['はるすぎて','なつきにけらし','しろたへの','ころもほすてふ','あまのかぐやま'],
['あしびきの','やまどりのをの','しだりをの','ながながしよを','ひとりかもねむ'],
['たごのうらに','うちいでてみれば','しろたへの','ふじのたかねに','ゆきはふりつつ'],
['おくやまに','もみぢふみわけ','なくしかの','こゑきくときぞ','あきはかなしき'],
['かささぎの','わたせるはしに','おくしもの','しろきをみれば','よぞふけにける'],
['あまのはら','ふりさけみれば','かすがなる','みかさのやまに','いでしつきかも'],
['わがいほは','みやこのたつみ','しかぞすむ','よをうぢやまと','ひとはいふなり'],
['はなのいろは','うつりにけりな','いたづらに','わがみよにふる','ながめせしまに'],
['これやこの','ゆくもかへるも','わかれては','しるもしらぬも','あふさかのせき'],
['わたのはら','やそしまかけて','こぎいでぬと','ひとにはつげよ','あまのつりぶね'],
['あまつかぜ','くものかよひぢ','ふきとぢよ','をとめのすがた','しばしとどめむ'],
['つくばねの','みねよりおつる','みなのがは','こひぞつもりて','ふちとなりぬる'],
['みちのくの','しのぶもぢずり','たれゆゑに','みだれそめにし','われならなくに'],
['きみがため','はるののにいでて','わかなつむ','わがころもでに','ゆきはふりつつ'],
['たちわかれ','いなばのやまの','みねにおふる','まつとしきかば','いまかへりこむ'],
['ちはやぶる','かみよもきかず','たつたがは','からくれなゐに','みづくくるとは'],
['すみのえの','きしによるなみ','よるさへや','ゆめのかよひぢ','ひとめよくらむ'],
['なにはがた','みじかきあしの','ふしのまも','あはでこのよを','すぐしてよとや'],
['わびぬれば','いまはたおなじ','なにはなる','みをつくしても','あはむとぞおもふ'],
['いまこむと','いひしばかりに','ながつきの','ありあけのつきを','まちいでつるかな'],
['ふくからに','あきのくさきの','しをるれば','むべやまかぜを','あらしといふらむ'],
['つきみれば','ちぢにものこそ','かなしけれ','わがみひとつの','あきにはあらねど'],
['このたびは','ぬさもとりあへず','たむけやま','もみぢのにしき','かみのまにまに'],
['なにしおはば','あふさかやまの','さねかづら','ひとにしられで','くるよしもがな'],
['をぐらやま','みねのもみぢば','こころあらば','いまひとたびの','みゆきまたなむ'],
['みかのはら','わきてながるる','いづみがは','いつみきとてか','こひしかるらむ'],
['やまざとは','ふゆぞさびしさ','まさりける','ひとめもくさも','かれぬとおもへば'],
['こころあてに','をらばやをらむ','はつしもの','おきまどはせる','しらぎくのはな'],
['ありあけの','つれなくみえし','わかれより','あかつきばかり','うきものはなし'],
['あさぼらけ','ありあけのつきと','みるまでに','よしののさとに','ふれるしらゆき'],
['やまがはに','かぜのかけたる','しがらみは','ながれもあへぬ','もみぢなりけり'],
['ひさかたの','ひかりのどけき','はるのひに','しづごころなく','はなのちるらむ'],
['たれをかも','しるひとにせむ','たかさごの','まつもむかしの','ともならなくに'],
['ひとはいさ','こころもしらず','ふるさとは','はなぞむかしの','かににほひける'],
['なつのよは','まだよひながら','あけぬるを','くものいづこに','つきやどるらむ'],
['しらつゆに','かぜのふきしく','あきののは','つらぬきとめぬ','たまぞちりける'],
['わすらるる','みをばおもはず','ちかひてし','ひとのいのちの','をしくもあるかな'],
['あさぢふの','をののしのはら','しのぶれど','あまりてなどか','ひとのこひしき'],
['しのぶれど','いろにいでにけり','わがこひは','ものやおもふと','ひとのとふまで'],
['こひすてふ','わがなはまだき','たちにけり','ひとしれずこそ','おもひそめしか'],
['ちぎりきな','かたみにそでを','しぼりつつ','すゑのまつやま','なみこさじとは'],
['あひみての','のちのこころに','くらぶれば','むかしはものを','おもはざりけり'],
['あふことの','たえてしなくは','なかなかに','ひとをもみをも','うらみざらまし'],
['あはれとも','いふべきひとは','おもほえで','みのいたづらに','なりぬべきかな'],
['ゆらのとを','わたるふなびと','かぢをたえ','ゆくへもしらぬ','こひのみちかな'],
['やへむぐら','しげれるやどの','さびしきに','ひとこそみえね','あきはきにけり'],
['かぜをいたみ','いはうつなみの','おのれのみ','くだけてものを','おもふころかな'],
['みかきもり','ゑじのたくひの','よるはもえ','ひるはきえつつ','ものをこそおもへ'],
['きみがため','をしからざりし','いのちさへ','ながくもがなと','おもひけるかな'],
['かくとだに','えやはいぶきの','さしもぐさ','さしもしらじな','もゆるおもひを'],
['あけぬれば','くるるものとは','しりながら','なほうらめしき','あさぼらけかな'],
['なげきつつ','ひとりぬるよの','あくるまは','いかにひさしき','ものとかはしる'],
['わすれじの','ゆくすゑまでは','かたければ','けふをかぎりの','いのちともがな'],
['たきのおとは','たえてひさしく','なりぬれど','なこそながれて','なほきこえけれ'],
['あらざらむ','このよのほかの','おもひでに','いまひとたびの','あふこともがな'],
['めぐりあひて','みしやそれとも','わかぬまに','くもがくれにし','よはのつきかな'],
['ありまやま','ゐなのささはら','かぜふけば','いでそよひとを','わすれやはする'],
['やすらはで','ねなましものを','さよふけて','かたぶくまでの','つきをみしかな'],
['おほえやま','いくののみちの','とほければ','まだふみもみず','あまのはしだて'],
['いにしへの','ならのみやこの','やへざくら','けふここのへに','にほひぬるかな'],
['よをこめて','とりのそらねは','はかるとも','よにあふさかの','せきはゆるさじ'],
['いまはただ','おもひたえなむ','とばかりを','ひとづてならで','いふよしもがな'],
['あさぼらけ','うぢのかはぎり','たえだえに','あらはれわたる','せぜのあじろぎ'],
['うらみわび','ほさぬそでだに','あるものを','こひにくちなむ','なこそをしけれ'],
['もろともに','あはれとおもへ','やまざくら','はなよりほかに','しるひともなし'],
['はるのよの','ゆめばかりなる','たまくらに','かひなくたたむ','なこそをしけれ'],
['こころにも','あらでうきよに','ながらへば','こひしかるべき','よはのつきかな'],
['あらしふく','みむろのやまの','もみぢばは','たつたのかはの','にしきなりけり'],
['さびしさに','やどをたちいでて','ながむれば','いづこもおなじ','あきのゆふぐれ'],
['ゆふされば','かどたのいなば','おとづれて','あしのまろやに','あきかぜぞふく'],
['おとにきく','たかしのはまの','あだなみは','かけじやそでの','ぬれもこそすれ'],
['たかさごの','をのへのさくら','さきにけり','とやまのかすみ','たたずもあらなむ'],
['うかりける','ひとをはつせの','やまおろしよ','はげしかれとは','いのらぬものを'],
['ちぎりおきし','させもがつゆを','いのちにて','あはれことしの','あきもいぬめり'],
['わたのはら','こぎいでてみれば','ひさかたの','くもゐにまがふ','おきつしらなみ'],
['せをはやみ','いはにせかるる','たきがはの','われてもすゑに','あはむとぞおもふ'],
['あはぢしま','かよふちどりの','なくこゑに','いくよねざめぬ','すまのせきもり'],
['あきかぜに','たなびくくもの','たえまより','もれいづるつきの','かげのさやけさ'],
['ながからむ','こころもしらず','くろかみの','みだれてけさは','ものをこそおもへ'],
['ほととぎす','なきつるかたを','ながむれば','ただありあけの','つきぞのこれる'],
['おもひわび','さてもいのちは','あるものを','うきにたへぬは','なみだなりけり'],
['よのなかよ','みちこそなけれ','おもひいる','やまのおくにも','しかぞなくなる'],
['ながらへば','またこのごろや','しのばれむ','うしとみしよぞ','いまはこひしき'],
['よもすがら','ものおもふころは','あけやらで','ねやのひまさへ','つれなかりけり'],
['なげけとて','つきやはものを','おもはする','かこちがほなる','わがなみだかな'],
['むらさめの','つゆもまだひぬ','まきのはに','きりたちのぼる','あきのゆふぐれ'],
['なにはえの','あしのかりねの','ひとよゆゑ','みをつくしてや','こひわたるべき'],
['たまのをよ','たえなばたえね','ながらへば','しのぶることの','よわりもぞする'],
['みせばやな','をじまのあまの','そでだにも','ぬれにぞぬれし','いろはかはらず'],
['きりぎりす','なくやしもよの','さむしろに','ころもかたしき','ひとりかもねむ'],
['わがそでは','しほひにみえぬ','おきのいしの','ひとこそしらね','かわくまもなし'],
['よのなかは','つねにもがもな','なぎさこぐ','あまのをぶねの','つなでかなしも'],
['みよしのの','やまのあきかぜ','さよふけて','ふるさとさむく','ころもうつなり'],
['おほけなく','うきよのたみに','おほふかな','わがたつそまに','すみぞめのそで'],
['はなさそふ','あらしのにはの','ゆきならで','ふりゆくものは','わがみなりけり'],
['こぬひとを','まつほのうらの','ゆふなぎに','やくやもしほの','みもこがれつつ'],
['かぜそよぐ','ならのをがはの','ゆふぐれは','みそぎぞなつの','しるしなりける'],
['ひともをし','ひともうらめし','あぢきなく','よをおもふゆゑに','ものおもふみは'],
['ももしきや','ふるきのきばの','しのぶにも','なほあまりある','むかしなりけり'],
['へ','む','へ','む','へ']
];

// 入力方法を切り替える
function switchLanguage(Language) {
  switch (Language) {
    case 'A':
      return 'a';
    case 'a':
      return 'あ';
    case 'あ':
      return 'ア';
    case 'ア':
      return 'A';
    default:
      return 'A';
  }
}

// 現在のマップを出力
function nowMapping() {
  switch (lang) {
    case 'A':
      return EnglishMap;
    case 'a':
      return englishMap;
    case 'あ':
      return JapaneseMap;
    case 'ア':
      return japaneseMap;
    default:
      return EnglishMap;
  }
}

// 入力(モールス信号)を文字に変換
function convertToString(morseCode) {
  switch (lang) {
    case 'a':
      return englishMap[morseCode] || '';
    case 'あ':
      return JapaneseMap[morseCode] || '';
    case 'ア':
      return japaneseMap[morseCode] || '';
    default:
      return EnglishMap[morseCode] || '';
  }
}

// 入力に濁点を付ける/外す
function convertDaku(letter){
  return DakuMap[letter] || letter;
}
// 入力に半濁点を付ける/外す,小文字/大文字
function convertHandaku(letter){
  return HandakuMap[letter] || letter;
}


// シーン遷移
function switchScene(now_scene) {
  switch (now_scene) {
    case 0:
      return 1;
    case 1:
      return 0;
    default:
      return 0;
  }
}
// 
function switchGame() {
  switch (scene) {
    case 0:
      gameStart(); break;
    case 1:
      gameEnd(); break;
    default:
      break;
  }
}


// 変換表を描画
function displayTable() {
  // リセット
  tableString = "";
  const nowMap = nowMapping();
  let wordsEnd = false;
  for (let i = 0; i < 100; i++) {
    const keys = Object.keys(nowMap);
    const ithKey = keys[i];
    // i番目のモールス信号によって改行を入れたりする
    if (ithKey !== '--------') {
      const value = nowMap[ithKey];
      if (ithKey === '-----' || ithKey === '.....' || ithKey === '......' || ithKey === '--.--.' || (wordsEnd == true && ithKey === '..')) {
        tableString += `<span class="word"><br>${value} ${ithKey}</span>`;
        wordsEnd = true;
      }else if (wordsEnd == false && i % 5 == 0) {
        tableString += `<span class="word"><br>${value} ${ithKey}</span>`;
      } else {
        tableString += `<span class="word">${value} ${ithKey}</span>`;
      }
    } else {
      i = nowMap.length;
    }
  }
  // 描画
  Table.innerHTML = tableString;
}

// 
function displayHyakunin() {
  hyakunin_0.innerHTML = hyakunin_M[0];
  hyakunin_1.innerHTML = hyakunin_M[1];
  hyakunin_2.innerHTML = hyakunin_M[2];
  hyakunin_3.innerHTML = hyakunin_M[3];
  hyakunin_4.innerHTML = hyakunin_M[4];
}
// 
function displayIssyu() {
  if (scene == 1) {
    if (nowMoji < mojisu[0]) {
      issyu_M[0] = '<span class="ok">' + issyu_ok_M[0] + '</span>' + gameString + morseString;
    } else if (nowMoji < (mojisu[0] + mojisu[1])) {
      issyu_M[1] = '<span class="ok">' + issyu_ok_M[1] + '</span>' + gameString + morseString;
    } else if (nowMoji < (mojisu[0] + mojisu[1] + mojisu[2])) {
      issyu_M[2] = '<span class="ok">' + issyu_ok_M[2] + '</span>' + gameString + morseString;
    } else if (nowMoji < (mojisu[0] + mojisu[1] + mojisu[2] + mojisu[3])) {
      issyu_M[3] = '<span class="ok">' + issyu_ok_M[3] + '</span>' + gameString + morseString;
    } else if (nowMoji < (mojisu[0] + mojisu[1] + mojisu[2] + mojisu[3] + mojisu[4])) {
      issyu_M[4] = '<span class="ok">' + issyu_ok_M[4] + '</span>' + gameString + morseString;
    }else if (nowMoji >= (mojisu[0] + mojisu[1] + mojisu[2] + mojisu[3] + mojisu[4])) {
      issyu_M[5] = morseString;
    }
  }
  for (let i = 0; i < 5; i++) {
    if ((issyu_ok_M[i] + gameString + morseString) == '') {
      issyu_M[i] = '<br>';
    }
  }
  issyu_0.innerHTML = issyu_M[0];
  issyu_1.innerHTML = issyu_M[1];
  issyu_2.innerHTML = issyu_M[2];
  issyu_3.innerHTML = issyu_M[3];
  issyu_4.innerHTML = issyu_M[4];
  issyu_5.innerHTML = issyu_M[5];
}

// メイン画面に描画
function displayCharacter() {
  if (scene == 0) 
    mainString = DisplayString;{
  }
  DisplayLetter = mainString + morseString;
  if (DisplayLetter == '') {
    DisplayLetter = '<br>';
  }
  if (scene == 0) {
    Display.innerHTML = DisplayLetter;
  } else {
    Display.innerHTML = '';
  }
  displayHyakunin();
  displayIssyu();
  langDisplay.innerHTML = lang;
  displayTable();
}

// テキストボックスに描画
function displayTextboxCharacter(character) {
  document.getElementById('Textbox').value = character;
}

// お知らせを描画
function displayNoticeCharacter(character) {
  console.log(character);
  if (character == '') {
    character = '<br>';
  }
  Notice.innerHTML = character;
}

function gameJudge() {
  if (nowMoji < mojisu[0]) {
    if (hyakunin[ku][0][nowMoji] == gameString) {
      issyu_ok_M[0] += gameString;
      DisplayString = '';
      gameString = '';
      displayCharacter();
      nowMoji ++;
    }
  } else if (nowMoji < (mojisu[0] + mojisu[1])) {
    if (hyakunin[ku][1][nowMoji - mojisu[0]] == gameString) {
      issyu_ok_M[1] += gameString;
      DisplayString = '';
      gameString = '';
      displayCharacter();
      nowMoji ++;
    }
  } else if (nowMoji < (mojisu[0] + mojisu[1] + mojisu[2])) {
    if (hyakunin[ku][2][nowMoji - (mojisu[0] + mojisu[1])] == gameString) {
      issyu_ok_M[2] += gameString;
      DisplayString = '';
      gameString = '';
      displayCharacter();
      nowMoji ++;
    }
  } else if (nowMoji < (mojisu[0] + mojisu[1] + mojisu[2] + mojisu[3])) {
    if (hyakunin[ku][3][nowMoji - (mojisu[0] + mojisu[1] + mojisu[2])] == gameString) {
      issyu_ok_M[3] += gameString;
      DisplayString = '';
      gameString = '';
      displayCharacter();
      nowMoji ++;
    }
  } else if (nowMoji < (mojisu[0] + mojisu[1] + mojisu[2] + mojisu[3] + mojisu[4])) {
    if (hyakunin[ku][4][nowMoji - (mojisu[0] + mojisu[1] + mojisu[2] + mojisu[3])] == gameString) {
      issyu_ok_M[4] += gameString;
      DisplayString = '';
      gameString = '';
      displayCharacter();
      nowMoji ++;
    }
  }

  if ((nowMoji >= (mojisu[0] + mojisu[1] + mojisu[2] + mojisu[3] + mojisu[4])) && isGameclear == false) {
    gameOver();
  }
}


// 文字等を入力により操作
function operateString(character) {
  // 最後の文字を削除
  if (character === '削除' && scene == 0) {
    if (DisplayString.length > 0 && DisplayString != '') {
      DisplayString = DisplayString.slice(0, -1);
    }
  }
  // 全ての文字を削除
  else if (character === '全消去' || (character === '削除' && scene == 1)) {
    DisplayString = '';
  }
  // 入力方式切り替え
  else if (character === '入力方式切替') {
    lang = switchLanguage(lang);
    displayCharacter();
  }
  // ゲームモード切り替え
  else if (character === 'ゲームモード切替') {
    switchGame();
  }
  // 濁点変換
  else if (character === '濁点') {
    if (DisplayString.length > 0 && DisplayString != '') {
      // 文字列の最後の文字を取得して置き換え
      const lastCharacter = DisplayString.charAt(DisplayString.length - 1);
      DisplayString = DisplayString.substring(0, DisplayString.length - 1) + convertDaku(lastCharacter);
    }
  }
  // 半濁点,小文字変換
  else if (character === '半濁点') {
    if (DisplayString.length > 0 && DisplayString != '') {
      // 文字列の最後の文字を取得して置き換え
      const lastCharacter = DisplayString.charAt(DisplayString.length - 1);
      DisplayString = DisplayString.substring(0, DisplayString.length - 1) + convertHandaku(lastCharacter);
    }
  }
  // 特殊コマンド以外なら入力(辞書後文字)を文字列に追加
  else {
    DisplayString += character;
  }

  if (scene == 1) {
    if (DisplayString != '') {
      gameString = DisplayString[DisplayString.length - 1];
    } else {
      gameString = '';
    }
    gameJudge();
  } else {
    // 文字列を描画
    displayCharacter();
  }
  // displayTextboxCharacter(DisplayString);
}

// モールス信号を文字等に変換して描画(まとまり)、スペースキーを離している時しか実行されない
function handleMorseString() {
  letterString = convertToString(morseString);
  // morseStringをリセット
  morseString = '';
  if (letterString) {
    operateString(letterString);
  }
  // 再描画
  displayCharacter();
}

// フォームのミリ秒数を取得
function timeReload() {
  TuuTime = document.form_t.tt.value;
  BlankTime = document.form_t.bt.value;
}

// キー等を離してから一定時間経過したらモールス信号を文字に変換する関数
function convertTimer() {
  clearTimeout(changeTimer);
  // 300ミリ秒後に変換
  changeTimer = setTimeout(() => {
    if (!isSpaceKeyDown) {
      handleMorseString();
    }
  }, BlankTime);
}


// ゲームモード切替時の関数
function gameStart() {
  scene = 1;
  isGameclear = false;
  gameStartTime = new Date().getTime();
  lang = 'あ';
  displayCharacter();
  // 文字列をリセット(ゲームに使うから)
  DisplayString = '';
  nowMoji = 0;
  // 0-99の乱数
  ku = Math.floor(Math.random() * 100);
  // ku = 100; // デバッグ用
  for (let i = 0; i < 5; i++) {
    hyakunin_M[i] = hyakunin[ku][i];
    mojisu[i] = hyakunin[ku][i].length;
  }
  displayCharacter();
}

// ゲームをクリア/失敗時の関数
function gameOver() {
  isGameclear = true;
  gameClearTime = new Date().getTime();
  NoticeDisplay = 'クリア！　タイム : ' + ((gameClearTime - gameStartTime) / 1000) + '秒';
  displayNoticeCharacter(NoticeDisplay);
}

// ゲームモード終了時の関数
function gameEnd() {
  scene = 0;
  DisplayString = mainString;
  gameString = '';
  hyakunin_M = ['','','','',''];
  issyu_ok_M = ['','','','',''];
  issyu_M = ['','','','','',''];

  displayCharacter();
}


// 音を鳴らし始める関数
function playSound(frequency) {
  // オシレーターを作成
  oscillator = audioContext.createOscillator();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
  // 出力に接続
  oscillator.connect(audioContext.destination);
  // 音を再生
  oscillator.start();
}

// 音を停止する関数
function stopSound() {
  if (oscillator) {
    // オシレーターを停止
    oscillator.stop();
  }
}


// モールス入力を押した瞬間に実行される関数
function morseDown() {
  // 900Hzの音を鳴らす
  playSound(900);
  isSpaceKeyDown = true;
  keyDownTime = new Date().getTime();
}

// モールス入力を離した瞬間に実行される関数
function morseUp() {
  stopSound();
  isSpaceKeyDown = false;
  keyUpTime = new Date().getTime();
  timeReload();
  // 何ミリ秒キーを押していたかを取得
  const duration = keyUpTime - keyDownTime;
  // 150ミリ秒以上でツーとする
  const morseCharacter = (duration >= TuuTime) ? '-' : '.';

  // モールス信号に変換された文字を文字列に追加
  if (morseCharacter === '.') {
    morseString += '.';
  } else if (morseCharacter === '-') {
    morseString += '-';
  }
  // 描画
  displayCharacter();
  // 変換タイマースタート
  convertTimer();
}


// 入力をクリップボードにコピーする関数 
function copy(text) {
  // navigator.clipboardが使えるか判定する
  if (navigator.clipboard) {
    // クリップボードへ書きこむ
    return navigator.clipboard.writeText(text).then(
      () => {
        //コピーログ
        NoticeDisplay = '"' + text + '"' + 'をコピーしました。';
        displayNoticeCharacter(NoticeDisplay);
      },
      () => {
        //コピー失敗ログ
        NoticeDisplay = 'Copy failed!';
        displayNoticeCharacter(NoticeDisplay);
      },
    ).then(() =>{
      // asyncやawaitを使えばちゃんと順番に実行できる。
      if (text == '') {
        text = 'a';
        // 実行できるが、'a'はすぐ死ぬ。
      }
    })
  }
  // navigator.clipboardが使えない場合
  else {
    //コピー失敗ログ
    NoticeDisplay = 'Copy failed';
    displayNoticeCharacter(NoticeDisplay);
  }

  /* ログ表示 なぜかここで表示を纏めてしようとすると上手くいかない
  displayNoticeCharacter(NoticeDisplay); */


  /* 元に戻す操作は(ここで引数が死ぬから)意味なし。むしろこれがあるとログが失敗する。非同期処理でクリップボードよりも早く実行される。
  if (text == '') {
    text = '<br>';
  }
  */
}


document.addEventListener('keydown', (event) => {
  // スペースキーを押した瞬間のイベント(実行自体は押している間行われ続ける)
  if (event.code === 'Space' && !isSpaceKeyDown) {
    morseDown();
  }
  // Aキーを押した時のイベント
  if (event.code === 'KeyA') {
    DisplayString = '';
    displayCharacter();
  }
  // Cキーを押した時のイベント
  if (event.code === 'KeyC') {
    copy(DisplayString);
  }
  // Gキーを押した時のイベント
  if (event.code === 'KeyG') {
    switchGame();
  }
  // Xキーを押した時のイベント
  if (event.code === 'KeyX') {
    lang = switchLanguage(lang);
    displayCharacter();
  }
  // BackSpaceを押した時のイベント
  if (event.code === 'Backspace') {
    NoticeDisplay = '削除は"......"です。';
    displayNoticeCharacter(NoticeDisplay);
  }
});

document.addEventListener('keyup', (event) => {
  // スペースキーを離した瞬間のイベント
  if (event.code === 'Space') {
    morseUp();
  }
});

// 仮想スペースキーを押す
document.getElementById('space').onmousedown = morseDown;

// 仮想スペースキーを離す
document.getElementById('space').onmouseup = morseUp;


// // ボタンを押すとコピーする
// document.getElementById('copy').onclick = () => {
//   copy(DisplayString);
// }


// 最初の描画
displayCharacter();