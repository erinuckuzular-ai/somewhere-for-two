"""Editorial corrections applied on top of research/properties/*.json by scripts/build_data.py.

Each entry removes or softens a detail that could not be traced to the listing itself.
Keys are property ids; values replace the named fields (dotted paths allowed)."""

CORRECTIONS = {
    'swan-inn-swinbrook': {
        'distinctive': 'A Cotswold inn beside the River Windrush, with dinner and your bed under one roof.',
        'summary': 'A historic inn in the village of Swinbrook, close to Burford. Rooms are in the inn or its converted barn, and breakfast is included. You can eat downstairs, open the champagne and walk to bed.',
    },
    'plough-inn-finstock': {
        'distinctive': 'A village pub with rooms on the edge of the old Wychwood Forest, under two hours from Islington.',
        'summary': 'An inn in a small Oxfordshire village with a restaurant and bar downstairs and compact, modern rooms. One of the easiest drives here, with Blenheim and the Cotswolds close by.',
    },
    'plumcot-halt-canterbury': {
        'summary': 'A railway carriage turned into a one-bedroom hideaway with a king-size bed, indoor fireplace, kitchen and private garden. You get a private, quirky base with a cathedral city on foot, so dinner out needs no driving.',
        'whyGo': ['Genuinely unusual and entirely private', 'Indoor fireplace and king-size bed', 'Walk to Canterbury for dinner and midnight', 'One of the shorter drives in the collection'],
        'drawbacks': ['Non-refundable, and the host must accept the request (up to 24 h)', 'Ask about steps up to the carriage if access matters', 'No hot tub or bath', 'Near the top of the budget once fuel is added'],
        'wellness.fireplace': 'Indoor fireplace (private)', 'room.heating': 'Heating plus indoor fireplace',
    },
    'shingle-shack-dungeness': {
        'distinctive': 'A contemporary shack beside the shingle desert of Dungeness, with its own deck.',
        'summary': "A detached, bright little house on Britain's strangest and most cinematic stretch of coast, with a private deck looking across the shingle. The map pin is approximate, so ask the host how far it is to the beach.",
    },
    'cross-at-croscombe': {
        'drawbacks': ['Standard double bed, simple room', 'Free cancellation only runs until 29 Dec', 'No fire, bath or spa in the room', 'Check-in closes at 19:00'],
    },
    'hermitage-sapperton': {
        'distinctive': 'A private one-bedroom house in Sapperton, a quiet Cotswold village near Cirencester.',
        'summary': 'A whole house for two in one of the quieter, wooded corners of the Cotswolds, with a full kitchen, dishwasher, radiant heating and a private patio. Every review category is rated 5.0.',
        'whyGo': ['Entire private house in a real Cotswold village', 'Airbnb 5.0 across all six categories', 'Full kitchen for a private New Year dinner', 'Cirencester about a quarter of an hour away'],
    },
    'barcombe-mills-retreat': {
        'distinctive': 'A cottage in a country garden near the River Ouse, north of Lewes.',
        'summary': 'A two-bedroom cottage with its own fenced garden at Barcombe Mills in the Sussex countryside. Central heating, full kitchen and dishwasher, and perfect 5.0 scores in every category.',
    },
    'pheasant-field-cabin': {
        'summary': 'A studio cabin in the High Weald with a sheltered verandah, fire pit and grill, looking out to a reservoir. No wifi and no TV, by design.',
    },
    'parva-farmhouse-tintern': {
        'summary': 'A stone guesthouse on the bank of the Wye with river-view rooms, a dining room and an honesty bar in the lounge. Breakfast is included, and the Wye Valley Walk is on the doorstep.',
        'drawbacks': ['Guesthouse room, not a private hideaway', "Check the abbey's New Year hours: heritage sites often close on 1 January", 'No spa, and no fire stated for the room', 'Midnight will be quiet here'],
    },
    'a-coque-line': {'distinctive': "A historic farmhouse in Wallonia's hill country, scoring 9.7 from 171 guests."},
    'mill-house-maescar': {
        'drawbacks': ['One of the longer drives in the UK list', 'Cleanliness rated 4.8, slightly below most places here', 'Three bedrooms is more house than you need', 'Host must accept the request; remote lanes in winter'],
    },
    'mill-at-glynhir': {'distinctive': 'A converted water mill on the edge of the Brecon Beacons, scoring 9.8 from 227 guests.'},
    'villa-vauban-ypres': {
        'summary': "A handsome guesthouse with large garden-view rooms, walk-in showers, minibar and a garden terrace, on the edge of Ypres's old town.",
    },
    'het-houten-paard-ypres': {
        'distinctive': 'A 45 m² suite in the old town of Ypres, with free parking, for £171.',
        'whyGo': ['One of the cheapest stays across the Channel', 'A full 45 m² suite', 'Booking.com 9.3 from 175 reviews'],
    },
    'de-stuifduinen-wetteren': {
        'whyGo': ['A bath of your own', 'Kitchenette and balcony', 'Booking.com 9.5', 'The city of Ghent has announced midnight fireworks, about 26 minutes away'],
        'nye.summary': 'Go into Ghent for dinner and the city countdown, then come back to your own bath and balcony. Expect road closures and a walk from the car.',
        'nye.fireworks': {
            'status': 'confirmed',
            'detail': 'City of Ghent countdown at Portus Ganda on 31 Dec 2026, from 23:00, with fireworks at midnight. Expect road closures, and check the low-emission zone before driving into the centre.',
            'source': 'https://stad.gent/nl/cultuur-vrije-tijd/nieuws-evenementen/gent-telt-af-naar-2027-met-vuurwerk-en-gewoon-gelukkig-nieuwjaar',
        },
    },
    'villa-h-garden-cramant': {
        'summary': "A self-contained 50 m² studio with kitchen, walk-in shower and private entrance in Cramant, among the chardonnay slopes south of Épernay. Guests mention a champagne welcome and the jacuzzi. Épernay's Avenue de Champagne is eleven minutes away.",
    },
}

# Times shown on a listing we did not capture; the site then uses a cautious default.
NOT_CAPTURED_CHECKOUT = {'passe-partout-oedelem', 'a-coque-line', 'martinushoeve-oudenaarde'}

# Places whose drive time looks like a bad geocode. The place stays, the time goes.
SUSPECT_NEARBY = {('pheasant-field-cabin', 'Battle Abbey')}
