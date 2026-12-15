// Product data — kept separate from presentation. Replace with an API call later.
window.CATALOG = {
  sides: {
    men: {
      title: "Men's Collection",
      blurb: 'Bold, refined pieces in gold, silver and steel — made to be worn every day.',
      cats: [['chains','Chains'],['necklaces','Necklaces'],['rings','Rings'],['bracelets','Bracelets'],['watches','Watches'],['pendants','Pendants']]
    },
    women: {
      title: "Women's Collection",
      blurb: 'Delicate and brilliant — diamonds, pearls and polished gold for every occasion.',
      cats: [['earrings','Earrings'],['necklaces','Necklaces'],['engagement','Engagement Rings'],['bracelets','Bracelets'],['bangles','Bangles'],['anklets','Anklets']]
    }
  },
  products: [
    {id:1,side:'men',cat:'chains',name:'Cuban Link Chain',metal:'gold',price:1850,old:2100,pop:95,isNew:false,desc:'Solid 18k yellow gold Cuban link, 55 cm, box clasp.'},
    {id:2,side:'men',cat:'chains',name:'Rope Chain',metal:'gold',price:1290,pop:70,isNew:true,desc:'Twisted 14k gold rope chain, 50 cm, lobster clasp.'},
    {id:3,side:'men',cat:'necklaces',name:'Onyx Bead Necklace',metal:'silver',price:380,pop:60,isNew:false,desc:'8 mm black onyx beads with a sterling silver clasp.'},
    {id:4,side:'men',cat:'rings',name:'Signet Ring',metal:'gold',price:960,pop:88,isNew:false,desc:'14k gold oval signet ring, ready for engraving.'},
    {id:5,side:'men',cat:'bracelets',name:'Woven Silver Bracelet',metal:'silver',price:420,old:520,pop:75,isNew:false,desc:'Hand-woven sterling silver links with magnetic clasp.'},
    {id:6,side:'men',cat:'watches',name:'Chronograph Watch',metal:'gold',price:3200,pop:92,isNew:true,desc:'Automatic movement, champagne dial, sapphire crystal, 42 mm.'},
    {id:7,side:'men',cat:'pendants',name:'Dog-Tag Pendant',metal:'silver',price:540,pop:65,isNew:false,desc:'Polished sterling silver tag on a rolo chain.'},
    {id:8,side:'men',cat:'pendants',name:'Compass Pendant',metal:'gold',price:610,old:720,pop:55,isNew:true,desc:'Gold-plated sterling compass with a diamond-cut finish.'},
    {id:9,side:'women',cat:'earrings',name:'Gold Hoop Earrings',metal:'gold',price:690,pop:90,isNew:false,desc:'Lightweight 18k gold hoops with a hinged closure.'},
    {id:10,side:'women',cat:'earrings',name:'Pearl Drop Earrings',metal:'pearl',price:520,old:640,pop:80,isNew:true,desc:'Akoya pearls on 18k gold posts.'},
    {id:11,side:'women',cat:'necklaces',name:'Diamond Solitaire Necklace',metal:'silver',price:5200,pop:85,isNew:false,desc:'1.0 ct round brilliant diamond in platinum.'},
    {id:12,side:'women',cat:'engagement',name:'Solitaire Engagement Ring',metal:'silver',price:6800,pop:97,isNew:false,desc:'1.2 ct round brilliant, platinum cathedral setting.'},
    {id:13,side:'women',cat:'engagement',name:'Halo Engagement Ring',metal:'gold',price:4900,old:5600,pop:93,isNew:true,desc:'0.9 ct centre stone with a pavé diamond halo.'},
    {id:14,side:'women',cat:'bracelets',name:'Diamond Tennis Bracelet',metal:'silver',price:2800,pop:78,isNew:false,desc:'2.4 ct total weight in 18k white gold.'},
    {id:15,side:'women',cat:'bangles',name:'Polished Gold Bangle',metal:'gold',price:880,old:1050,pop:83,isNew:false,desc:'Slim 18k gold bangle with a mirror finish.'},
    {id:16,side:'women',cat:'anklets',name:'Charm Anklet',metal:'gold',price:340,pop:58,isNew:true,desc:'Fine gold chain anklet with three star charms.'}
  ],
  orders: [
    {no:'#MA-3021',date:'3 Nov 2026',item:'Pearl Drop Earrings',status:'Delivered',total:520},
    {no:'#MA-3077',date:'1 Dec 2026',item:'Signet Ring',status:'Shipped',total:960}
  ]
};
