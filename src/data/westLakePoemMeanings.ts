import { WEST_LAKE_POEMS } from "./westLakePoems";

type EnglishLineTuple<Lines extends readonly string[]> =
  Lines extends readonly [string, ...infer Rest extends readonly string[]]
    ? readonly [string, ...EnglishLineTuple<Rest>]
    : readonly [];

type WestLakePoemMeaningMap = {
  readonly [Poem in (typeof WEST_LAKE_POEMS)[number] as Poem["id"]]: EnglishLineTuple<Poem["lines"]>;
};

export const WEST_LAKE_POEM_MEANINGS_EN = {
  "bai-juyi-qiantang-lake-spring": [
    "North of Gushan Temple and west of Jia Pavilion,",
    "the spring lake has just reached its banks, beneath low-hanging clouds.",
    "Early orioles compete for the sun-warmed trees.",
    "New swallows peck at spring mud for their nests.",
    "Wild blossoms are beginning to dazzle the eye.",
    "Tender grass barely covers the horses' hooves.",
    "I love the lake's eastern shore and can never walk it enough—",
    "the White Sand Causeway beneath green poplars.",
  ],
  "bai-juyi-hangzhou-spring-view": [
    "Wanghai Tower shines in the glow of dawn.",
    "Along the river dike, feet tread the bright white sand.",
    "At night, the roar of the tide enters Wu Zixu's temple.",
    "Spring-green willows hide Su Xiaoxiao's home.",
    "Red-sleeved weavers show off silk in persimmon-calyx patterns.",
    "Green tavern flags offer new wine in pear-blossom season.",
    "Who made the road southwest from the lakeside temple?",
    "One slanting band of green grass, like a sash at a skirt's waist.",
  ],
  "bai-juyi-west-lake-farewell": [
    "The road ahead looks bleak in wind and haze.",
    "At the farewell feast, parting music catches in the pipes and strings.",
    "Painted brows need not try to hold back the governor's carriage.",
    "Imperial favor allowed me to stay for only three years.",
    "Banquet mats spread beneath the shade of green vines.",
    "Pleasure boats lie among red lotus blooms.",
    "Every turn of the head reveals another place to cherish.",
    "Yet hardest of all to leave is the lakeshore.",
  ],
  "bai-juyi-west-lake-evening-return": [
    "Willow-lined lake, pine-clad isle, and the lotus-flower temple—",
    "at evening we take up the oars and leave the sanctuary.",
    "Loquats hang low, heavy with mountain rain.",
    "Palm leaves shiver in the cool wind off the water.",
    "Misted waves gently sway the open blue.",
    "Temple halls and towers lean into the setting sun.",
    "Once ashore, please turn and look back:",
    "a palace on Penglai, floating in the middle of the sea.",
  ],
  "bai-juyi-yi-jiangnan-hangzhou": [
    "When I remember Jiangnan,",
    "what I remember most is Hangzhou:",
    "searching for osmanthus blossoms by the hill temple in moonlight,",
    "watching the tide from my pillow in the governor's pavilion.",
    "When will I return again?",
  ],
  "su-shi-west-lake-rain-2": [
    "In sunlight the shimmering water is at its loveliest.",
    "Veiled in rain, the mountains are wondrous too.",
    "If West Lake were compared to the beauty Xi Shi,",
    "lightly or richly adorned, she is lovely either way.",
  ],
  "su-shi-wanghu-tower-1": [
    "Black clouds spill ink, but have not yet covered the hills.",
    "White rain leaps like pearls, scattering into the boat.",
    "A wind sweeps over the land and suddenly blows it all away.",
    "Beneath Wanghu Tower, the water stretches clear as the sky.",
  ],
  "yang-wanli-jingci-linzi-fang": [
    "West Lake in the sixth lunar month is truly unlike any other time.",
    "Its scenery is different from every other season.",
    "Lotus leaves reach the sky in endless green.",
    "Sunlit lotus blossoms glow an extraordinary red.",
  ],
  "lin-sheng-linan-inn": [
    "Beyond green hills rise more hills; beyond towers, more towers.",
    "When will the songs and dances by West Lake ever end?",
    "The warm breeze lulls the revelers into a haze,",
    "until they take Hangzhou for the lost capital, Bianzhou.",
  ],
  "liu-yong-wanghai-chao": [
    "Blessed with the southeast's finest terrain and the great city of the Three Wu, Qiantang has prospered since ancient times.",
    "Misty willows, painted bridges, wind-blown curtains, green screens—and homes by the tens of thousands.",
    "Cloud-high trees ring the sandy dikes; furious tides roll up snow; the natural moat knows no end.",
    "Markets display pearls and jewels; households overflow with silk, each vying in luxury.",
    "The two lakes and layered peaks are serene and beautiful.",
    "Here are autumn osmanthus and lotus blossoms stretching for miles.",
    "Flutes play in the clear day, water-chestnut songs drift through the night, and fishermen and lotus girls laugh at leisure.",
    "A thousand riders surround the governor's lofty banner.",
    "Drunk, he listens to flutes and drums and composes praise of mist and sunset.",
    "One day these fine scenes will be painted and carried back to the imperial court to boast of.",
  ],
  "bai-juyi-spring-lake": [
    "In spring, the lake is like a painted scene,",
    "with jagged peaks encircling its level waters.",
    "Ranks of pines spread a thousand shades of green across the hills.",
    "The moon places a single pearl at the heart of the waves.",
    "Early rice shoots rise like threads pulled from an emerald carpet.",
    "New reeds unfurl like the sash of a green silk skirt.",
    "I still cannot bring myself to leave Hangzhou;",
    "half of what holds me here is this lake.",
  ],
  "pan-lang-jiuquanzi-west-lake": [
    "I remember West Lake endlessly, leaning on the upstairs rail to gaze all day.",
    "Fishing boats drift in twos and threes; the islets rest in clear autumn.",
    "A faint flute sounds among the reed plumes, and rows of white birds suddenly startle into flight.",
    "Since leaving, I idly tend my fishing rod; my thoughts wander into the chill of water and cloud.",
  ],
  "xu-yuanjie-lake": [
    "Among red-blossomed trees, orioles sing everywhere; grass grows, and white egrets cross the calm lake.",
    "The breeze is soft, the sun gentle, and spirits are light; at sunset, several boats return to flute and drum.",
  ],
  "zhang-hu-hangzhou-gushan-temple": [
    "Temple towers rise from a green peak; one path runs into the heart of the lake.",
    "Even without rain the hills stay moist; even without clouds the water lies in shade.",
    "The broken bridge is rough with wild moss; fallen blossoms lie deep in the empty courtyard.",
    "I still remember the moon at the west window, with bells sounding from the northern grove.",
  ],
  "lu-you-linan-spring-rain": [
    "The taste of worldly life has lately worn thin as gauze—who sent me riding to the capital as a guest?",
    "In a little tower I listen to spring rain all night; tomorrow, apricot-blossom sellers will call through deep lanes.",
    "On short paper I casually brush slanting lines of cursive; by the bright window I play at whisking fine tea foam.",
    "I need not sigh that official dust may stain my plain robe; I can still be home by Qingming.",
  ],
  "zhao-mengfu-yue-fei-tomb": [
    "Grass grows thick over Prince E's grave; in the bleak autumn, the stone beasts stand precariously.",
    "After the court fled south, ruler and ministers made light of the realm, while elders of the Central Plains watched in vain for their banners.",
    "The hero is dead—what use is lament now? With the land divided, the dynasty could no longer stand.",
    "Do not sing this song beside West Lake; its shining waters and hills cannot bear such sorrow.",
  ],
  "jiang-kui-lake-dwelling-2": [
    "When the lake wind is still and the moon pale, I lie watching cloud shadows enter the glass-clear water.",
    "A light boat suddenly passes my window, stirring one or two green reeds.",
  ],
  "bai-juyi-hangzhou-return-boat": [
    "Since leaving Qiantang's hills and waters, I have drunk little and felt too weary to write verse.",
    "I would entrust these feelings to a boat returning there, to let West Lake's wind and moon know.",
  ],
  "wang-anshi-hangzhou-wanghu-tower": [
    "Waterlight and mountain mist float in green; as the sun sets, I linger a little longer.",
    "From now on, this place can only return in dreams, where I will roam again with old friends.",
  ],
  "lin-bu-gushan-temple-view": [
    "Where do I lean on the rail, my thoughts drifting far? At the pavilion's western side, behind Gushan Pagoda.",
    "Temples in the woods darken like a faded scroll; floating fields lie scattered like squares on a Go board.",
    "Now and then a lone bird crosses the autumn view; the idle sunset raises a thread of cold smoke.",
    "I linger, loving that my cottage is nearby, and wait to return when the world is covered in snow.",
  ],
} as const satisfies WestLakePoemMeaningMap;
