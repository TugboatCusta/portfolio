// Edit this file to change the project list and skills.
const PROJECTS=[ // order matches data-scene 1..5 in index.html; id is the project's link, such as #fotgenie
 {id:'fotgenie',name:'FotGenie'},{id:'smart-city',name:'Smart City'},{id:'honeypots',name:'Honeypots'},{id:'smartrobo',name:'SmartRobo'},{id:'meerkat',name:'Meerkat'}];

// Picture galleries, by project id. To add a picture, put the file in the images folder and add a line here.
// Any id from PROJECTS above or MORE below works, and the gallery appears by itself.
// Add tall:true to upright pictures, so a gallery of them stays narrow.
const PICTURES={
 fotgenie:[
  {src:'images/fotgenie-match.webp',caption:'Match forecast, recent form and players to watch'},
  {src:'images/fotgenie-heatmap.webp',caption:'Heatmap of where a team played, with match stats'},
  {src:'images/fotgenie-value.webp',caption:'A player’s market value, and what drives the estimate'},
  {src:'images/fotgenie-player.webp',caption:'Player stats ranked against others in the same position'},
  {src:'images/fotgenie-team.webp',caption:'Team overview with results and players in form'},
  {src:'images/fotgenie-style-of-play.webp',caption:'A club’s style of play compared with the rest of the league'},
  {src:'images/fotgenie-track-record.webp',caption:'How last season’s table prediction turned out'}],
 skillup:[
  {src:'images/skillup-courses.webp',caption:'The course list, with search',w:1278,h:634}],
 'flight-route':[
  {src:'images/flight-route-search.webp',caption:'Route search on a 3D globe, with a choice of three algorithms'},
  {src:'images/flight-route-graph.webp',caption:'Airports as a node graph, for replaying how each algorithm searches'}],
 'tic-tac-toe':[
  {src:'images/tic-tac-toe-tie.webp',caption:'A tied game against the computer',tall:true}]};

// YouTube videos that play on the site. youtube is the code at the end of the video's link.
const VIDEOS={
 smartrobo:[
  {youtube:'O-3cIuu86ew',caption:'A full run on the track, including a 10 mm hump'},
  {youtube:'b0VxlQ2r320',caption:'Lifting or tipping the robot cuts its motors'}],
 meerkat:[
  {youtube:'UH0OkfFuR4E',caption:'Our HackRift 2026 demo of Meerkat'}]};

const MORE=[
 {id:'skillup',name:'SkillUp LMS',line:'Course platform for organisations, in Rust',
  text:'Organisations run courses on it with modules, quizzes and assignments. Quizzes are timed and multiple-choice answers are marked automatically, paid courses go through Stripe, and students who finish get a PDF certificate with a QR code anyone can use to verify it.',
  tech:'Rust, Actix Web, PostgreSQL, Stripe',url:'https://github.com/Minnnnno/LMS_Project'},
 {id:'football-explorer',name:'Football Explorer',line:'Browse players, teams and matches across two databases',
  text:'Browse players, teams, matches and season recaps, compare two players or teams side by side, search match events, view predictions and save favourites. Match data sits in PostgreSQL and event data in MongoDB.',
  tech:'Python, Flask, PostgreSQL, MongoDB',url:'https://github.com/ra1dev/INF2003_Project'},
 {id:'clarity',name:'Clarity',line:'Warns you before you share personal details with a chatbot',
  text:'Spots names, contact details, passwords and keys as you type a chat prompt, then offers to mask them before you send. A privacy dashboard shows what has been remembered and lets you correct or delete it. It is a design prototype with scripted replies.',
  tech:'HTML, CSS, JavaScript',url:'https://github.com/Minnnnno/inf2002-team08-2026'},
 {id:'flight-route',name:'Flight Route Finder',line:'Compares search algorithms on a 3D globe',
  text:'Finds routes between airports and draws them on a 3D globe with an estimated price. A dashboard compares how A*, Dijkstra and breadth-first search perform on the same trip.',
  tech:'Python, Flask, CesiumJS'},
 {id:'tic-tac-toe',name:'Tic-Tac-Toe',line:'Desktop game in plain C, for one or two players',
  text:'Play a friend or the computer at different difficulty levels. The computer uses minimax and a naive Bayes model to choose its moves, and a leaderboard keeps score.',
  tech:'C, GTK4, CMake'},
 {id:'timing',name:'C, Assembly and Python timing',line:'The same small programs, measured in three languages',
  text:'Solves the same small tasks, such as checking for primes and finding the largest number in a list, in C, ARM assembly and Python, and times each version to compare them.',
  tech:'C, ARM assembly, Python',url:'https://github.com/Minnnnno/CSC1104-'}];

const SKILLS={
 'Python':['FotGenie','Smart City','Honeypots','Meerkat','Football Explorer'],
 'C':['SmartRobo','Tic-Tac-Toe'],'Rust':['SkillUp LMS'],
 'JavaScript':['FotGenie','SkillUp LMS','Clarity'],'SQL':['FotGenie','SkillUp LMS','Football Explorer'],
 'HTML/CSS':['Clarity','SkillUp LMS','Football Explorer'],
 'FastAPI':['FotGenie','Smart City'],'Flask':['Football Explorer','Flight Route Finder'],'React':['FotGenie'],
 'Actix Web':['SkillUp LMS'],'Streamlit':['Meerkat'],'pandas':['FotGenie'],'NumPy':['FotGenie','Meerkat'],
 'scikit-learn':['FotGenie'],'CatBoost':['FotGenie'],'OpenCV':['Meerkat'],
 'PostgreSQL':['FotGenie','Smart City','SkillUp LMS','Football Explorer'],'PostGIS':['Smart City'],'MongoDB':['Football Explorer'],
 'Docker':['FotGenie','Honeypots'],'Kubernetes':['Honeypots'],'AWS':['Honeypots'],'GitHub Actions':['FotGenie'],'Vercel':['FotGenie']};
