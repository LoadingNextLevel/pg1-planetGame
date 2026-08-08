"use strict"


//________________________________________________________________________________________________MATERIAL REFINEMENT

const manualPolymerSynthesis = new ProductionFacility(
    false,
    6,
    "Manual Polymer Synthesis",
    "Facility where imported chemicals are mixed by hand in order to produce advanced polymers used in construction.",
    new Map(),
    new Map(),
    new Map([
        ["polymers", 1],
    ]),
)

//________________________________________________________________________________________________POWER GENERATION

const batteryBackup = new ProductionFacility(
    false,
    8,
    "Battery Backup Facility",
    "Provides inneficient energy production through offworld import.",
    new Map([
        ["polymers", 6],
    ]),
    new Map(),
    new Map([
        ["energy", 1]
    ])
);

const coalPowerplant = new ProductionFacility(
    false,
    2,
    "Coal Powerplant",
    "A primitive coal-burning powerplant. Produces pollution and energy with small amounts of energy as a byproduct.",
    new Map([
        ["metals", 3],
        ["minerals", 6],
        ["polymers", 4]
    ]),
    new Map([
        ["minerals",2],
    ]),
    new Map([
        ["energy",2],
        ["heat",1],
    ]),
);

/*
const debugGenerator = new ProductionFacility(
    true,
    0.2,
    "Debug Facility",
    "For Testing Purposes, Generates Obsene Amounts of Power",
    new Map(),
    new Map(),
    new Map([
        ["energy", 4],
    ]),
)*/

//________________________________________________________________________________________________MINING FACILITIES

const mineralMine = new ProductionFacility(
    false,
    2,
    "Mineral Mine",
    "An industrial mining site which collects raw metals useful for manufacturing. Produces heat and pollutants as a byproduct.",
    new Map([
        ["energy",6],
        ["polymers", 8],
    ]),
    new Map([
        ["energy",2],
    ]),
    new Map([
        ["metals",1],
        ["minerals", 2],
    ]),
);


//________________________________________________________________________________________________CLIMATE MODIFICATION

const evaporativeAtmoGen = new ProductionFacility(
    false,
    6,
    "Evaporative Atmosphere Generator",
    "Heats specialized chemicals into warm vapor and releases it to increase the planet's atmosphere. Creates heat and small quantities of pollutants as a byproduct.",
    new Map([
        ["metals", 16],
        ["polymers", 14],
        ["minerals", 12],
    ]),
    new Map([
        ["energy", 2],
        ["water", 2],
        ["minerals", 1],
    ]),
    new Map([
        ["atmosphere", 3],
        ["heat", 2],
        ["pollution", 1],
    ])
);

//________________________________________________________________________________________________HEAT MANAGMENT

const heatMitigation = new ProductionFacility(
    false,
    4,
    "Heat Mitigation Facility IDK",
    "I have no clue what this one does. :c",
    new Map([
        ["metals", 4],
        ["polymers", 36],
        ["energy", 14],
    ]),
    new Map([
        ["heat", 14],
        ["energy", 24],
        ["water", 14],
    ]),
    new Map([
        ["atmosphere", 2],
    ])
)

//________________________________________________________________________________________________WATER INDUCTION

const waterProduction = new ProductionFacility(
    false,
    4,
    "Water Aquifer Mine",
    "Taps into the planet's natural water reservoirs and redistributes it onto the planet's surface. Very inneficient.",
    new Map([
        ["metals", 16],
        ["polymers", 13],
        ["energy", 4],
        ["minerals", 7],
    ]),
    new Map([
        ["energy", 1],
        ["minerals", 1],
    ]),
    new Map([
        ["water", 2],
        ["atmosphere", 1],
    ])
)

//________________________________________________________________________________________________ BIOMASS SEEDING

    //BALLOON RELEASES ALGEA SPORES <-- Maybe this would work better as a project instead of a facility

//________________________________________________________________________________________________POLLUTION CLEANUP

const pollutionRecycler = new ProductionFacility(
    false,
    7,
    "Pollution Recycler",
    "Dissolves select pollutants into their base components and recycles them into usable manufacturing materials.",
    new Map([
        ["metals", 24],
        ["minerals", 48],
        ["polymers", 88],
    ]),
    new Map([
        ["energy", 6],
        ["pollution", 12],
    ]),
    new Map([
        ["polymers", 16],
        ["minerals", 3],
        ["metals", 6],
    ])
)



//i don't know how to code :') i am sorry 