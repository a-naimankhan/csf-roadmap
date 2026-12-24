// Раздел «Схемы»: атака по шагам, без защиты и с защитой.
// schemeSvg() зависит только от аргументов, поэтому тот же кадр можно записать в видео.
// a: участники {id:[x, y, значок, подпись]}
// Шаг: s текст; m сообщения [от, кому, текст, вид, место на линии 0..1, изгиб]; n заметки у участника [текст, вид, цвет];
// v вид участника (bad, ok, dim, hide); l новая подпись; q занятых мест в очереди. Всё, кроме m, держится до изменения.
const PAINT={y:'#e8b400',b:'#3b7de0',r:'#e0523b',g:'#2f9e58',o:'#e87d1e',br:'#8a5a33'};
const SCHEMES=[
{id:'evil',g:2,lec:4,p:8,st:'cloud',t:'Evil Twin: чужой Wi-Fi с твоим именем',hook:'Кто-то надел форму курьера. Ты смотришь на форму, а не на человека.',rx:/evil twin|public wi-fi|enhanced open/i,
a:{you:[90,48,'phone','Ты'],evil:[90,200,'bad','Чужой ноутбук'],site:[90,352,'srv','Сайт'],cafe:[290,130,'wifi','Wi-Fi кафе']},
modes:[['Без защиты',[
{s:'Вчера ты сидел в кафе. Телефон запомнил имя сети: Cafe_WiFi.',v:{evil:'hide'},m:[['you','cafe','Cafe_WiFi']]},
{s:'Сегодня рядом сел чужой. Его точка доступа называется точно так же.',v:{evil:'bad',cafe:'dim'},n:{evil:[['имя: Cafe_WiFi','bad']]}},
{s:'Телефон узнал имя и подключился сам. Чья это точка на самом деле, он не проверил.',m:[['you','evil','Cafe_WiFi']]},
{s:'Теперь весь трафик идёт через чужого. Это man-in-the-middle, человек посередине.',m:[['you','evil','запрос'],['evil','site','запрос']],n:{evil:[['видит, куда ты ходишь','bad']]}},
{s:'Раз он посередине, он может подсунуть тебе фейковую страницу входа.',m:[['evil','you','«войдите»','bad']]},
{s:'Ты вводишь пароль и сам отдаёшь его чужому.',m:[['you','evil','пароль','bad']],n:{evil:[['пароль у него','bad']]},end:'bad'}]],
['С VPN',[
{s:'Телефон опять попался и подключился к двойнику. Но VPN включён.',v:{evil:'bad',cafe:'dim'},l:{site:'VPN-сервер'},n:{evil:[['имя: Cafe_WiFi','bad']],you:[['VPN включён','ok']]},m:[['you','evil','Cafe_WiFi']]},
{s:'VPN шифрует всё ещё на телефоне, до того как данные выйдут в воздух.',n:{you:[['запрос → x7#k9q','ok']]}},
{s:'Через чужого идёт шум. Передать его дальше он может, прочитать нет.',m:[['you','evil','x7#k9q','ok'],['evil','site','x7#k9q','ok']],n:{evil:[['видит только шум']]}},
{s:'VPN-сервер расшифровывает запрос и сам передаёт его сайту.',v:{site:'ok'},n:{site:[['x7#k9q → запрос','ok']]}},
{s:'Двойник остался без данных. Но VPN не поможет, если ты сам введёшь пароль на фейковом сайте.',v:{you:'ok'},n:{evil:[['ничего полезного']]},end:'ok'}]]]},
{id:'proxy',g:1,v:'video/proxy.mp4',lec:11,p:10,st:'login',t:'Phishing proxy: почему код не спасает',hook:'Официант, который бегает между тобой и настоящей кухней. Еда та же, но карту он уже переписал.',rx:/phishing proxy|passkey|two-factor|password manager help/i,
a:{you:[90,48,'phone','Ты'],fake:[90,200,'bad','Фейковый сайт'],real:[90,352,'srv','Настоящий сайт']},
modes:[['Пароль и код',[
{s:'Приходит письмо: «Войдите, иначе аккаунт закроют». Ссылка ведёт на похожий адрес.',v:{fake:'bad'},m:[['fake','you','ссылка','bad']],n:{fake:[['moibank-login.example','bad']],real:[['moibank.example']]}},
{s:'Ты вводишь пароль. Фейк тут же передаёт его настоящему сайту.',m:[['you','fake','пароль','bad'],['fake','real','пароль','bad']],n:{fake:[['есть пароль','bad']]}},
{s:'Настоящий сайт видит верный пароль и честно шлёт тебе код.',m:[['real','you','код 4821','',.5,340]]},
{s:'Ты вводишь код на фейке. Он успевает передать его, пока код живой.',m:[['you','fake','4821','bad'],['fake','real','4821','bad']],n:{fake:[['пароль и код','bad']]}},
{s:'Сайт открывает сеанс, но cookie получает фейк. Пароль и код больше не нужны: он уже внутри.',m:[['real','fake','cookie сеанса','bad']],n:{fake:[['вошёл как ты','bad']]},end:'bad'}]],
['С passkey',[
{s:'То же письмо и та же ссылка. Но вместо пароля у тебя passkey: ключ в телефоне.',v:{fake:'bad'},m:[['fake','you','ссылка','bad']],n:{you:[['ключ для moibank.example','ok']],fake:[['moibank-login.example','bad']],real:[['moibank.example']]}},
{s:'Ты нажимаешь «Войти». Настоящий сайт просит: докажи, что ключ у тебя.',m:[['you','fake','войти'],['fake','real','войти']]},
{s:'Фейк передаёт просьбу тебе и ждёт подпись.',m:[['real','fake','подпиши'],['fake','you','подпиши','bad']]},
{s:'Телефон сравнивает адреса. Ключ создан для другого сайта, поэтому подписи не будет.',v:{you:'ok'},n:{you:[['moibank-login.example?','bad'],['нет такого ключа','ok']]}},
{s:'Фейку нечего передать. Человека можно обмануть похожим адресом, а passkey нет.',n:{fake:[['пусто']]},end:'ok'}]]]},
{id:'syn',g:2,lec:3,p:7,st:'syn',t:'SYN flood: очередь из пустых мест',hook:'Тысяча человек бронирует столики в кафе и не приходит. Мест нет, хотя внутри пусто.',rx:/syn |half-open|tcp connection flood/i,
a:{you:[75,48,'phone','Ты'],evil:[285,48,'bad','Ботнет'],srv:[180,235,'srv','Сервер']},slots:8,
modes:[['Без защиты',[
{s:'Обычное знакомство: «Можно?», «Да, жду», «Начинаю». Это three-way handshake.',q:0,v:{evil:'dim'},m:[['you','srv','SYN','',.1],['srv','you','SYN-ACK','',.5],['you','srv','ACK','ok',.88]]},
{s:'Ботнет шлёт первый шаг с адресов, которых не существует. Под каждый сервер держит место.',q:3,v:{evil:'bad'},m:[['evil','srv','SYN SYN SYN','bad']]},
{s:'Сервер отвечает в пустоту и ждёт третий шаг. Он не придёт.',q:6,m:[['srv','evil','SYN-ACK','',.45]],n:{srv:[['жду ACK…']]}},
{s:'Очередь забита соединениями, открытыми наполовину: half-open.',q:8,v:{srv:'bad'},m:[['evil','srv','SYN SYN SYN','bad']],n:{srv:[['мест нет','bad']]}},
{s:'Приходишь ты, а места нет. Сервер никто не взломал, но он недоступен. Сломана availability.',m:[['you','srv','SYN','',.4]],v:{you:'dim'},end:'bad'}]],
['С SYN cookies',[
{s:'Приходит тот же поток SYN. Но сервер больше не держит под них место.',q:0,v:{evil:'bad'},m:[['evil','srv','SYN SYN SYN','bad']]},
{s:'Вместо этого он отвечает временным паролем и забывает о запросе.',m:[['srv','evil','пароль','ok',.45]],n:{srv:[['ничего не помню','ok']]}},
{s:'Несуществующие адреса не ответят. Сервер ничего не потерял, очередь пустая.',n:{srv:[['очередь пустая','ok']]}},
{s:'Ты настоящий: получил пароль и вернул его третьим шагом. Только теперь занято место.',q:1,m:[['you','srv','SYN','',.1],['srv','you','пароль','ok',.5],['you','srv','ACK + пароль','ok',.88]],v:{you:'ok'}},
{s:'Сайт работает. Но при огромной атаке проверка паролей сама нагружает процессор.',v:{srv:'ok'},n:{srv:[['работает','ok']]},end:'ok'}]]]},
{id:'dh',g:0,lec:8,p:9,st:'dh',t:'Diffie-Hellman: секрет при свидетелях',hook:'Смешать краски легко, а разделить обратно почти нельзя.',rx:/diffie-hellman/i,
a:{you:[70,48,'phone','Ты'],site:[70,352,'srv','Сайт'],ear:[285,200,'bad','Подслушивает']},
modes:[['Ключ открыто',[
{s:'Вы с сайтом хотите шифровать переписку одним ключом. Ты его придумал.',v:{ear:'bad'},n:{you:[['ключ: 853']]}},
{s:'Ключ надо как-то передать. Ты отправляешь его по сети.',m:[['you','site','ключ 853','bad']],n:{site:[['ключ: 853']]}},
{s:'Сеть слышат другие. Теперь ключ есть и у чужого.',n:{ear:[['ключ: 853','bad']]}},
{s:'Дальше всё зашифровано, но чужой читает каждое слово. Замок хороший, а ключ у вора.',m:[['you','site','x7#k9q','bad']],end:'bad'}]],
['Diffie-Hellman',[
{s:'Вы открыто договорились об общей краске. Её видят все, и это не страшно.',v:{ear:'bad'},n:{you:[['общая','','y']],site:[['общая','','y']],ear:[['общая','','y']]}},
{s:'Каждый придумал свою секретную краску и никому её не показал.',n:{you:[['общая','','y'],['мой секрет','','b']],site:[['общая','','y'],['секрет сайта','','r']]}},
{s:'Каждый смешал секрет с общей краской и отправил только смесь.',m:[['you','site','зелёная','',.35],['site','you','оранжевая','',.35]],n:{ear:[['общая','','y'],['зелёная смесь','','g'],['оранжевая смесь','','o']]}},
{s:'К чужой смеси каждый добавил свой секрет. Получился один и тот же цвет: общий ключ.',v:{you:'ok',site:'ok'},n:{you:[['оранжевая + мой секрет','','b'],['= общий ключ','ok','br']],site:[['зелёная + секрет сайта','','r'],['= общий ключ','ok','br']]}},
{s:'Чужой видел всё, что летело по сети, но из смеси секрет не достать. А кто на том конце, проверяет уже сертификат.',n:{ear:[['общая','','y'],['две смеси','','g'],['ключа нет','bad']]},end:'ok'}]]]},
{id:'https',g:0,lec:8,p:10,st:'keys',t:'HTTPS: что делает замочек',hook:'Курьер один раз надёжно привёз ключ от сейфа. Дальше работает быстрый сейф.',rx:/https combine|padlock|root certificate|lifetime of website/i,
a:{you:[70,48,'phone','Ты'],site:[70,352,'srv','Сайт'],ear:[285,200,'bad','Подслушивает']},
modes:[['HTTP',[
{s:'Сайт без замочка. Ты отправляешь пароль, и он летит обычным текстом.',v:{ear:'bad'},m:[['you','site','пароль 1234','bad']]},
{s:'Любой по дороге читает его как открытку.',n:{ear:[['пароль: 1234','bad']]}},
{s:'Подменить страницу он тоже может: заметить это нечем.',m:[['site','you','другая страница','bad']],n:{ear:[['пароль: 1234','bad'],['меняет страницу','bad']]},end:'bad'}]],
['HTTPS',[
{s:'Браузер здоровается и перечисляет шифры, которые умеет.',v:{ear:'bad'},m:[['you','site','привет, вот шифры']]},
{s:'Сайт показывает сертификат, свой паспорт. Браузер проверяет, кто его выдал.',m:[['site','you','сертификат']],n:{you:[['паспорт настоящий','ok']]}},
{s:'Медленная асимметричная часть нужна один раз: договориться об общем ключе.',m:[['you','site','договорились','ok']],n:{you:[['общий ключ','ok']],site:[['общий ключ','ok']]}},
{s:'Дальше всё шифрует быстрый симметричный AES. Поэтому в HTTPS оба вида сразу.',m:[['you','site','x7#k9q','ok']],n:{ear:[['видит только шум']]}},
{s:'Замочек значит: канал закрыт. Он не значит, что сайт честный: у мошенника тоже бывает сертификат.',v:{you:'ok',site:'ok'},end:'ok'}]]]},
{id:'sign',g:0,lec:8,p:14,st:'keys',t:'Цифровая подпись: кто и что подписал',hook:'Сургучная печать на письме. Прочитать можно, незаметно изменить нельзя.',rx:/digital signature|never signed/i,
a:{you:[90,48,'phone','Ты'],evil:[90,200,'bad','Посредник'],bank:[90,352,'srv','Банк']},
modes:[['Без подписи',[
{s:'Ты отправляешь банку поручение: перевести 100.',v:{evil:'bad'},m:[['you','evil','100']],n:{you:[['перевод: 100']]}},
{s:'По дороге посредник меняет сумму.',m:[['evil','bank','900','bad']],n:{evil:[['100 → 900','bad']]}},
{s:'Банк верит. Ни подмены, ни автора ему не видно.',v:{bank:'bad'},n:{bank:[['перевёл 900','bad']]},end:'bad'}]],
['С подписью',[
{s:'Сначала считается hash поручения, его отпечаток.',v:{evil:'bad'},n:{you:[['перевод: 100'],['hash: a1f3']]}},
{s:'Ты шифруешь hash своим приватным ключом. Это и есть подпись.',n:{you:[['перевод: 100'],['подпись готова','ok']]}},
{s:'Посредник снова меняет сумму. Новую подпись он сделать не может: приватный ключ только у тебя.',m:[['you','evil','100 + подпись','ok'],['evil','bank','900 + подпись','bad']],n:{evil:[['100 → 900','bad']]}},
{s:'Банк открывает подпись твоим публичным ключом и сравнивает отпечатки.',n:{bank:[['в подписи: a1f3'],['получилось: 7c02','bad']]}},
{s:'Не совпало, перевода нет. Но сумму посредник видел: подпись не прячет текст.',v:{bank:'ok'},n:{bank:[['отказ','ok']]},end:'ok'}]]]},
{id:'fs',g:0,lec:9,p:8,st:'fs',t:'Forward secrecy: ключ украли, а прошлое закрыто',hook:'После каждого разговора выбрасываешь и замок, и ключ.',rx:/forward secrecy|one signal message/i,
a:{you:[70,48,'phone','Ты'],site:[70,352,'srv','Сайт'],ear:[285,200,'bad','Записывает']},
modes:[['Один ключ на всё',[
{s:'Все разговоры целый год закрывает один постоянный ключ.',v:{ear:'bad'},m:[['you','site','x7#k9q']],n:{you:[['ключ А']],site:[['ключ А']]}},
{s:'Чужой ничего не понимает, но терпеливо всё записывает.',n:{ear:[['запись за год']]}},
{s:'Через год он крадёт ключ с сервера.',m:[['site','ear','ключ А','bad']]},
{s:'И открывает весь год разом, задним числом.',n:{ear:[['прочитал весь год','bad']]},end:'bad'}]],
['Новый ключ каждый раз',[
{s:'Для каждого сеанса создаётся новый временный ключ.',v:{ear:'bad'},m:[['you','site','x7#k9q','ok']],n:{you:[['ключ сеанса 1','ok']],site:[['ключ сеанса 1','ok']]}},
{s:'Разговор закончен, ключ удалён с обеих сторон.',n:{you:[['ключ 1 удалён']],site:[['ключ 1 удалён']],ear:[['запись есть']]}},
{s:'Через год чужой крадёт главный ключ сайта.',m:[['site','ear','главный ключ','bad']]},
{s:'Старые записи он не открывает: нужных ключей больше нет ни у кого.',v:{you:'ok'},n:{ear:[['запись не открыть','ok']]}},
{s:'Прошлое в безопасности. А главный ключ надо срочно сменить: им можно притвориться сайтом.',v:{site:'ok'},end:'ok'}]]]},
{id:'cookie',g:1,lec:10,p:9,st:'click',t:'Кража cookie: вход без пароля и кода',hook:'Браслет «всё включено». Кто его надел, того и обслуживают, паспорт не спросят.',rx:/session cookie|infostealer|without the password or a 2fa/i,
a:{you:[90,48,'phone','Твоё устройство'],site:[90,352,'srv','Сайт'],evil:[285,200,'bad','Чужой']},
modes:[['Украли',[
{s:'Ты вошёл по-честному: пароль и код. Сайт выдал cookie сеанса, чтобы не спрашивать снова.',v:{evil:'dim'},m:[['you','site','пароль + код','',.35],['site','you','cookie','ok',.3]],n:{you:[['cookie: браслет','ok']]}},
{s:'Ты скачал взломанную игру, а внутри stealer. За секунды он собрал всё из браузера.',v:{you:'bad',evil:'bad'},n:{you:[['stealer внутри','bad']]}},
{s:'Cookie и сохранённые пароли улетели чужому.',m:[['you','evil','cookie','bad']],n:{evil:[['твой браслет','bad']]}},
{s:'Он показывает cookie сайту. Сайт видит браслет и пускает: пароль и 2FA уже пройдены.',m:[['evil','site','cookie','bad']],n:{evil:[['вошёл как ты','bad']]},end:'bad'}]],
['Закрыли сеансы',[
{s:'Cookie уже украли. Но браслет выдаёт сайт, и сайт же может его отменить.',v:{evil:'bad'},n:{evil:[['твой браслет','bad']]}},
{s:'С чистого устройства ты жмёшь «Выйти на всех устройствах».',l:{you:'Чистое устройство'},m:[['you','site','выйти везде','ok']]},
{s:'Сайт отменяет все старые cookie.',v:{site:'ok'},n:{site:[['старые cookie: нет','ok']]}},
{s:'Чужой приходит с тем же браслетом, но он больше не работает.',m:[['evil','site','cookie','bad']],n:{evil:[['не пустили']]}},
{s:'Потом смени пароли: stealer забрал и их. А заражённое устройство сначала вылечи.',v:{you:'ok'},end:'ok'}]]]},
{id:'supply',g:1,lec:10,p:11,st:'click',t:'Supply chain: яд на заводе',hook:'Магазин честный, упаковка целая. Продукт испортили ещё на производстве.',rx:/supply chain|xz utils|trusted extension/i,
a:{lib:[90,48,'srv','Библиотека'],prog:[90,200,'srv','Программа'],you:[90,352,'phone','Ты'],evil:[285,48,'bad','«Помощник»']},
modes:[['Как заразили',[
{s:'Программы собирают из тысяч готовых частей. Ты ставишь программу и доверяешь всем сразу.',v:{evil:'hide'},m:[['lib','prog','часть кода'],['prog','you','обновление']]},
{s:'В проекте XZ Utils появился вежливый помощник. Два года он честно работал и получил права.',v:{evil:''},m:[['evil','lib','помощь']],n:{evil:[['доверие: 2 года']]}},
{s:'Потом он тихо добавил backdoor, потайной вход.',v:{evil:'bad',lib:'bad'},m:[['evil','lib','backdoor','bad']]},
{s:'Дальше яд пошёл обычной дорогой, с нормальным обновлением.',v:{prog:'bad'},m:[['lib','prog','часть кода','bad'],['prog','you','обновление','bad']]},
{s:'Ты ничего не нарушил: официальный сайт, свежая версия. В этом и опасность supply chain.',v:{you:'bad'},end:'bad'}]],
['Как ловят',[
{s:'Часть уже заражена. Но у компании есть список: из чего собрана каждая программа.',v:{evil:'bad',lib:'bad'},n:{prog:[['список частей','ok']]}},
{s:'Обновление ставят сначала на тестовые компьютеры, а не на все.',l:{you:'Тестовая группа'},m:[['lib','prog','часть кода','bad'],['prog','you','обновление','bad']]},
{s:'Вход стал медленнее на полсекунды. Кто-то не отмахнулся и проверил почему.',n:{you:[['+0,5 с: странно','ok']]}},
{s:'Плохую часть нашли по списку и вернули прошлую версию.',v:{prog:'ok',you:'ok'},m:[['prog','you','прошлая версия','ok']],n:{prog:[['часть заменили','ok']]}},
{s:'Полной защиты нет: XZ Utils в 2024 поймали случайно. Но так под ударом остаются единицы, а не все.',end:'ok'}]]]},
{id:'smurf',g:2,lec:3,p:5,st:'syn',t:'Smurf: один крик, отвечает вся улица',hook:'Кто-то крикнул на весь двор твоим голосом. Отвечать все придут к тебе.',rx:/smurf|icmp/i,
a:{evil:[300,48,'bad','Чужой'],net:[130,48,'wifi','Роутер сети'],d1:[60,205,'phone','Устройство'],d2:[180,205,'phone','Устройство'],d3:[300,205,'phone','Устройство'],vic:[180,352,'srv','Жертва']},
modes:[['Атака',[
{s:'Чужой шлёт один ping, но в адресе отправителя пишет не себя, а жертву.',v:{evil:'bad'},m:[['evil','net','ping','bad']],n:{evil:[['«я жертва»','bad']]}},
{s:'Запрос идёт на broadcast-адрес, то есть сразу всем в сети.',m:[['net','d1','ping','bad'],['net','d2','ping','bad'],['net','d3','ping','bad']]},
{s:'Каждое устройство вежливо отвечает. Но не чужому, а жертве.',m:[['d1','vic','ответ','bad',.4],['d2','vic','ответ','bad',.4],['d3','vic','ответ','bad',.4]],n:{vic:[['1 ping → 3 ответа','bad']]}},
{s:'В сети сотни устройств, поэтому один запрос превращается в сотни ответов. Жертва тонет.',v:{vic:'bad'},n:{vic:[['недоступна','bad']]},end:'bad'}]],
['Broadcast закрыт',[
{s:'Тот же ping с чужим адресом отправителя.',v:{evil:'bad'},m:[['evil','net','ping','bad']],n:{evil:[['«я жертва»','bad']]}},
{s:'Роутер настроен не раздавать такие запросы на всю сеть.',v:{net:'ok'}},
{s:'Устройства ничего не услышали и не ответили. Усиления нет.',v:{vic:'ok'},n:{vic:[['тишина','ok']]}},
{s:'Обычный ICMP flood так не остановить: там ботнет сам шлёт много запросов, без чужой сети.',end:'ok'}]]]},
{id:'sqli',g:3,lec:7,p:5,st:'sqli',t:'SQL injection: ввод стал командой',hook:'В анкете в графе «Имя» написали приказ, и секретарь его выполнил.',rx:/sql injection|quotation mark|moveit/i,
a:{who:[90,48,'phone','Гость'],form:[90,200,'srv','Форма входа'],db:[90,352,'srv','База']},
modes:[['Без проверки',[
{s:'Ты пишешь имя. Форма вставляет его в запрос к базе.',m:[['who','form','Аня'],['form','db','запрос']],n:{form:[["имя = 'Аня'"]]}},
{s:'Приходит чужой и вместо имени пишет кусок команды.',v:{who:'bad'},l:{who:'Чужой'},m:[['who','form',"' OR 1=1 --",'bad']]},
{s:'Форма склеивает всё подряд. Кавычка закрыла имя, остальное стало командой.',v:{form:'bad'},n:{form:[["имя = '' OR 1=1 --",'bad']]},m:[['form','db','запрос','bad']]},
{s:'1=1 верно всегда. База честно выполняет и отдаёт все записи.',v:{db:'bad'},m:[['db','form','все записи','bad']],n:{db:[['условие верно всегда','bad']]}},
{s:'Чужой вошёл без пароля. Базу никто не ломал: она просто послушалась.',n:{who:[['вошёл','bad']]},end:'bad'}]],
['С проверкой ввода',[
{s:'Чужой пишет то же самое.',v:{who:'bad'},l:{who:'Чужой'},m:[['who','form',"' OR 1=1 --",'bad']]},
{s:'Форма проверяет ввод: кавычки и слова вроде SELECT не проходят как есть.',v:{form:'ok'},n:{form:[['это просто текст','ok']]}},
{s:'База получает имя как данные и ищет человека с таким странным именем.',m:[['form','db','имя-текст','ok']],n:{db:[['такого нет','ok']]}},
{s:'Вход закрыт. Признак дыры на экзамене: ввели кавычку, а сайт показал ошибку базы.',v:{db:'ok'},n:{who:[['не вошёл']]},end:'ok'}]]]},
{id:'ransom',g:3,lec:12,p:14,st:'ir',t:'Шифровальщик: что спасает компанию',hook:'Пожар. Сначала закрыть двери, потом тушить, потом заносить мебель.',rx:/ransomware|offline or immutable|maersk|3-2-1|closing the backdoor/i,
a:{pc:[90,48,'phone','Компьютер'],srv:[90,200,'srv','Сервер'],bak:[90,352,'srv','Резервная копия'],evil:[285,48,'bad','Шифровальщик']},
modes:[['Копия в той же сети',[
{s:'Кто-то открыл вложение из письма.',v:{evil:'bad',pc:'bad'},m:[['evil','pc','вложение','bad']]},
{s:'Вирус идёт по сети и шифрует сервер.',v:{srv:'bad'},m:[['pc','srv','шифрует','bad']],n:{srv:[['файлы закрыты','bad']]}},
{s:'Копия лежала в той же сети. Её он нашёл тоже.',v:{bak:'bad'},m:[['srv','bak','шифрует','bad']],n:{bak:[['тоже закрыта','bad']]}},
{s:'Остаётся записка с выкупом. Но оплата не гарантирует, что данные вернут.',n:{evil:[['«плати»','bad']]},end:'bad'}]],
['Копия offline',[
{s:'Вирус уже на сервере. Но одна копия отключена от сети.',v:{evil:'bad',pc:'bad',srv:'bad',bak:'ok'},l:{bak:'Копия offline'},m:[['pc','srv','шифрует','bad']],n:{bak:[['не достать','ok']]}},
{s:'Containment: сначала отрезать от сети. Не выключать и не стирать, в памяти улики.',v:{evil:'dim'},n:{srv:[['отключён от сети','ok']]}},
{s:'Eradication: убрать вирус и закрыть дыру, через которую он вошёл.',v:{srv:'',pc:''},n:{srv:[['чисто, дыра закрыта','ok']]}},
{s:'Recovery: вернуть данные из чистой копии, по частям, и следить дальше.',v:{srv:'ok'},m:[['bak','srv','данные','ok']],n:{srv:[['работает','ok']]}},
{s:'Порядок на экзамене: Containment → Eradication → Recovery. Если первым идёт recovery, вирус зашифрует всё снова.',v:{pc:'ok'},end:'ok'}]]]}
];
const SITE_PAL={bg:'var(--card)',ink:'var(--ink)',mut:'var(--mut)',line:'var(--line)',ok:'var(--ok)',bad:'var(--bad)',okbg:'var(--okbg)',badbg:'var(--badbg)'};
const ICON={phone:c=>`<rect x="-9" y="-15" width="18" height="30" rx="4" fill="none" stroke="${c}" stroke-width="2.5"/><path d="M-2 10h4" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`,
srv:c=>[-14,-4,6].map(y=>`<rect x="-14" y="${y}" width="28" height="8" rx="2" fill="none" stroke="${c}" stroke-width="2.2"/><circle cx="-9" cy="${y+4}" r="1.6" fill="${c}"/>`).join(''),
wifi:c=>`<g fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round"><path d="M-14-4q14-12 28 0M-8 3q8-7 16 0"/></g><circle cy="10" r="2.8" fill="${c}"/>`,
bad:c=>`<path d="M-15-3h30M-14-3q14-20 28 0z" stroke="${c}" stroke-width="3" fill="${c}" stroke-linejoin="round"/><circle cx="-6" cy="6" r="3" fill="${c}"/><circle cx="6" cy="6" r="3" fill="${c}"/>`};
// Состояние на шаге i складывается из всех шагов до него
function schemeState(sc,mode,i){const st={v:{},n:{},l:{},q:0};sc.modes[mode][1].slice(0,i+1).forEach(x=>{Object.assign(st.v,x.v);Object.assign(st.n,x.n);Object.assign(st.l,x.l);if(x.q!=null)st.q=x.q});return st}
const schemeH=sc=>sc.slots?345:402;
function schemeSvg(sc,mode,i,p,P){const st=schemeState(sc,mode,i),prev=i?schemeState(sc,mode,i-1):{v:{},n:{},l:{},q:0},step=sc.modes[mode][1][i],M=step.m||[],c=x=>Math.max(0,Math.min(1,x)),ez=x=>1-Math.pow(1-c(x),3),after=M.length?c((p-.75)*4):ez(p);
const col=k=>k==='bad'?P.bad:k==='ok'?P.ok:P.ink,TX=(x,y,t,z,f,a='middle',w=600,o=1)=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" text-anchor="${a}" font-weight="${w}" opacity="${o}">${t}</text>`;let o='',pills='';
M.forEach(([a,b,t,k,pos=.5,bend=0],n)=>{const A=sc.a[a],B=sc.a[b],q=ez(p*M.length-n);if(q<=0)return;const L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uy=(B[1]-A[1])/L;
// Встречные сообщения расходятся в стороны, чтобы стрелки не слились
const both=M.some((z,j)=>j!==n&&z[0]===b&&z[1]===a)&&!bend,s=both?9:0,r0=uy>0?48:34,r1=uy<0?56:36,x0=bend?A[0]+24:A[0]+ux*r0-uy*s,y0=bend?A[1]-26:A[1]+uy*r0+ux*s,x1=bend?B[0]+38:B[0]-ux*r1-uy*s,y1=bend?B[1]+8:B[1]-uy*r1+ux*s;
const cx=(x0+x1)/2+bend,cy=(y0+y1)/2,at=u=>bend?[(1-u)*(1-u)*x0+2*u*(1-u)*cx+u*u*x1,(1-u)*(1-u)*y0+2*u*(1-u)*cy+u*u*y1]:[x0+(x1-x0)*u,y0+(y1-y0)*u],C=k==='bad'?P.bad:k==='ok'?P.ok:P.mut;
let d='';for(let u=0;u<=20;u++){const z=at(q*u/20);d+=(u?'L':'M')+z[0].toFixed(1)+' '+z[1].toFixed(1)}const e=at(q),g=at(Math.max(0,q-.06)),an=Math.atan2(e[1]-g[1],e[0]-g[0])*180/Math.PI;
o+=`<path d="${d}" fill="none" stroke="${C}" stroke-width="2.5"/><path d="M-9-6L1 0-9 6z" fill="${C}" transform="translate(${e[0].toFixed(1)} ${e[1].toFixed(1)}) rotate(${an.toFixed(0)})"/>`;
const w=t.length*7.3+18,m=at(pos*q),x=Math.max(w/2+2,Math.min(358-w/2,m[0]));pills+=`<rect x="${(x-w/2).toFixed(1)}" y="${(m[1]-12).toFixed(1)}" width="${w}" height="24" rx="6" fill="${k==='bad'?P.badbg:k==='ok'?P.okbg:P.bg}" stroke="${C}" stroke-width="1.8"/>`+TX(x.toFixed(1),(m[1]+4.5).toFixed(1),t,13,P.ink)});
Object.entries(sc.a).forEach(([id,[x,y,ic,lb]])=>{const v=st.v[id],was=prev.v[id];if(v==='hide')return;const op=v==='dim'?.35:was==='hide'?ez(p):1,C=v==='bad'?P.bad:v==='ok'?P.ok:P.ink;
o+=`<g opacity="${op}"><circle cx="${x}" cy="${y}" r="28" fill="${v==='bad'?P.badbg:v==='ok'?P.okbg:P.bg}" stroke="${C}" stroke-width="2.5"/><g transform="translate(${x} ${y})">${ICON[ic](C)}</g><g stroke="${P.bg}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${TX(x,y+44,st.l[id]||lb,13,P.ink)}</g></g>`;
const N=st.n[id];if(!N)return;const fresh=JSON.stringify(N)!==JSON.stringify(prev.n[id]),O=fresh?after:1,down=x>200,h=20,y0=down?y+66:y+5-(N.length-1)*h/2,x0=down?Math.min(x,285):x+40;
N.forEach(([t,k,pc],j)=>{const yy=y0+j*h,wd=t.length*6.9,tx=down?x0-wd/2+(pc?8:0):x0+(pc?18:0);if(pc)o+=`<circle cx="${tx-10}" cy="${yy-4.5}" r="6.5" fill="${PAINT[pc]}" opacity="${O}"/>`;o+=TX(tx,yy,t,13,k?col(k):P.mut,'start',600,O)})});
if(sc.slots){const s=36,x0=180-sc.slots*s/2,f=prev.q+(st.q-prev.q)*(M.length?c((p-.4)*1.8):p);for(let k=0;k<sc.slots;k++)o+=`<rect x="${x0+k*s+2}" y="300" width="${s-4}" height="20" rx="4" fill="${k<Math.round(f)?(st.v.srv==='ok'||mode?P.ok:P.bad):P.line}"/>`;o+=TX(180,338,`очередь: занято ${Math.round(f)} из ${sc.slots}`,13,P.mut)}
return o+pills}

let raf=0,auto=null;const stopScheme=()=>{cancelAnimationFrame(raf);clearTimeout(auto);auto=null};
const SG=()=>S.sch||(S.sch={});
const schemeFor=q=>SCHEMES.find(s=>s.rx.test(q));
const schemeLink=q=>{const s=schemeFor(q);return s?$('p',{class:'small'},$('a',{href:'#schemes/'+s.id},'Посмотреть схему: '+s.t)):null};

function schemesHome(){app.replaceChildren($('h1',{},'Схемы атак'),$('p',{},'Смотри, как атака идёт по шагам. Потом включи защиту и найди шаг, на котором всё ломается.'),$('p',{class:'mut'},`Посмотрел: ${SCHEMES.filter(s=>isDone('h:'+s.id)).length} из ${SCHEMES.length}. Галочку справа можно поставить или снять самому.`),
...['Крипта','Вход и устройства','Сеть','Данные и инциденты'].flatMap((h,g)=>[$('h2',{style:'margin-top:26px'},h),...SCHEMES.filter(s=>s.g===g).map(s=>{const d=[0,1].filter(m=>SG()[s.id+m]).length,b=btn('',()=>location.hash='schemes/'+s.id,'opt');b.append($('b',{},s.t),$('br'),$('span',{class:'mut small'},`Лекция ${s.lec}, слайд ${s.p}`+(d===2?' · посмотрел обе версии':d?' · посмотрел одну версию':'')));return pick(b,'h:'+s.id,s.t)})]))}

function schemePage(sc){let mode=0,i=0;const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 360 ${schemeH(sc)}`);svg.setAttribute('class','scheme');svg.setAttribute('aria-hidden','true');
const tabs=$('div',{class:'row'}),cnt=$('p',{class:'mut small'}),cap=$('p',{class:'cap','aria-live':'polite'}),foot=$('nav'),end=$('div'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const steps=()=>sc.modes[mode][1];
const play=()=>{cancelAnimationFrame(raf);const n=(steps()[i].m||[]).length,D=still?1:Math.max(1,n)*850,t0=performance.now();const f=t=>{const p=Math.min(1,Math.max(0,(t-t0)/D));svg.innerHTML=schemeSvg(sc,mode,i,p,SITE_PAL);if(p<1)raf=requestAnimationFrame(f)};if(still)svg.innerHTML=schemeSvg(sc,mode,i,1,SITE_PAL);else{svg.innerHTML=schemeSvg(sc,mode,i,0,SITE_PAL);raf=requestAnimationFrame(f)}};
// На телефоне после первого шага держим на экране сразу подпись, схему и кнопки
const fit=()=>{if(foot.getBoundingClientRect().bottom>innerHeight)tabs.scrollIntoView({block:'start'})};
const go=(m,k)=>{mode=m;i=k;draw();fit()};
const pause=()=>{clearTimeout(auto);auto=null};
const queue=()=>{if(i>=steps().length-1){pause();return}auto=setTimeout(()=>{i++;draw();fit();queue();if(!auto)draw()},Math.max(3200,steps()[i].s.length*62))};
const draw=()=>{const x=steps()[i],last=i===steps().length-1;play();tabs.replaceChildren(...sc.modes.map((m,k)=>{const b=btn(m[0],()=>{pause();go(k,0)},k===mode?'on':'');b.setAttribute('aria-pressed',k===mode);return b}));cnt.textContent=`Шаг ${i+1} из ${steps().length}`;cap.textContent=x.s;cap.className='cap'+(x.end?' '+x.end:'');
const back=btn('Назад',()=>{pause();go(mode,i-1)});back.disabled=!i;foot.replaceChildren(back,btn(auto?'Пауза':'Показать само',()=>{if(auto){pause();draw()}else{if(last)i=0;auto=1;draw();queue()}}),last?btn('Сначала',()=>{pause();go(mode,0)}):btn('Дальше',()=>{pause();go(mode,i+1)},'go'));
if(last&&!SG()[sc.id+mode]){SG()[sc.id+mode]=1;unmk('h:'+sc.id);save();drawMarks()}
const ids=bank().filter(b=>sc.rx.test(b.q)).map(b=>b.id);end.replaceChildren(...(last?[$('div',{class:'row'},mode?btn(`Проверить себя: вопросов ${ids.length}`,()=>start('train',ids,'Схема: '+sc.t.split(':')[0]),'go'):btn('Теперь то же самое: '+sc.modes[1][0],()=>{pause();go(1,0)},'go'),btn('Задание в игре',()=>location.hash=sc.st))]:[]))};
app.replaceChildren($('p',{},btn('← Схемы',()=>location.hash='schemes')),$('h1',{},sc.t),$('p',{},sc.hook),tabs,cnt,cap,$('div',{class:'lab schemebox'},svg),foot,end,markBtn('h:'+sc.id),...(sc.v?[$('h3',{style:'margin-top:26px'},'То же самое роликом'),$('video',{src:sc.v,controls:true,playsinline:true,preload:'metadata',style:'width:100%;max-height:70vh;background:#000'})]:[]),$('p',{class:'mut small'},`Лекция ${sc.lec}, слайд ${sc.p}. Схема упрощена.`));draw()}
