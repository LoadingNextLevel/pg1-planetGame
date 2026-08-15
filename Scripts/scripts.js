"use strict";
//General Variables
let tickRate = 1/60; // IN SECONDS
let elapsedTime = 0;
let dynamicValue = document.getElementById("dynamicValue");
//Planet Object Definition <- Will probably wanna abstract that into new document? Idk.
const planet = {

    listConditions: function(inGlobalResources){
        let conditionsList = "";
        const condAtmo = inGlobalResources.get("atmosphere");
        const condWater = inGlobalResources.get("water");
        const condHeat = inGlobalResources.get("heat");
        switch(true){
            case(condAtmo >= 1025):
                conditionsList = "Excessive Atmosphere"
                break;
            case(condAtmo >= 975):
                conditionsList = "Ideal Atmosphere"
                break;
            case (condAtmo >= 200):
                conditionsList = "Insufficient Atmosphere"
                break;
            case (condAtmo > 0):
                conditionsList = "Minimal Atmosphere";
                break;
            default:
                conditionsList = "No Atmosphere";
                break;
        }
        if(condAtmo < 60){
            conditionsList += "\n\n Severe Day/Night Temperature Variance"
        }
        switch(true){
            case(condWater >= 800):
                conditionsList += "\n\nExcessive Surface Water";
                break;
            case(condWater >= 725):
                conditionsList += "\n\nHigh Surface Water Content";
                break;
            case(condWater >= 675):
                conditionsList += "\n\nIdeal Surface Water";
                break;
            case(condWater >= 500):
                conditionsList += "\n\nInsufficient Surface Water";
                break;
            case(condWater > 0):
                conditionsList += "\n\nMinimal Surface Water";
                break;
            default:
                conditionsList += "\n\nNo Surface Water";
                break;
        }

        return conditionsList;
    }
};

//Why did I put this here???
let doc_root = document.querySelector(':root');


let resourcesCollectionMap = new Map([
    ["metals", 0],
    ["minerals", 0],
    ["polymers", 0],
    ["energy", 0],
    ["heat", 0],
    ["water", 0],
    ["atmosphere",0],
    ["biomass",0],
    ["biodiversity",0],
    ["pollution", 0],
]);


const ResourceMath = {
    validProduction: function(inCost, inAvailable) {
        let valid = true;
        for(let key of Array.from(resourcesCollectionMap.keys())){
            if((inAvailable.get(key) ?? 0) - (inCost.get(key) ?? 0) < 0){
                valid = false;
            }
        }
        return valid;
    },
    subtractResources: function(inCost, inAvailable){
        let updatedAmount = new Map();
        for(let key of Array.from(resourcesCollectionMap.keys())){
            let resourceAmount = (inAvailable.get(key) ?? 0) - (inCost.get(key) ?? 0);
            updatedAmount.set(key, resourceAmount);
        }
        return updatedAmount;
    },
    addResources: function(firstMap, secondMap){
        let updatedAmount = new Map();
        for(let key of Array.from(resourcesCollectionMap.keys())){
            let resourceAmount = (firstMap.get(key) ?? 0) + (secondMap.get(key) ?? 0);
            updatedAmount.set(key, resourceAmount);
        }
        return updatedAmount;
    },
}


function ProductionFacility(enabled, tickFrequency, facilityName, description, constructionResources, requiredResources, generatedResources) {
    this.enabled = enabled ?? true;
    this.tickFrequency = tickFrequency / tickRate ?? 12 / tickRate;
    this.tickValue = this.tickFrequency - 1;
    this.facilityName = facilityName ?? "Placeholder Facility Name";
    this.description = description ?? "Placeholder Facility Desc.";
    this.constructionResources = constructionResources ?? new Map();
    this.requiredResources = requiredResources ?? new Map();
    this.generatedResources = generatedResources ?? new Map();
    this.facilityID = 0;
    this.factoryProduce = function(){
        if((this.enabled && this.tickValue < this.tickFrequency)){
            this.tickValue += 1;
        }else if(this.enabled){
            this.tickValue = 0;
            if (ResourceMath.validProduction(this.requiredResources, gameState.worldResources)){
                gameState.updateResources("sub", this.requiredResources);
                for(let entry of this.generatedResources){
                    for(let amount = 0; amount < entry[1]; amount++){
                        gameUI.populateResourceTile(entry[0], this.tickFrequency);
                    }
                }
            }else{
                toggleFacility(this.facilityID);
            };
        };
        return gameState.worldResources;
    };
    gameState.registerFacility(this);
};


const gameState = {
    worldResources: resourcesCollectionMap,
    facilityList: [],
    productionQueue: new Set(),
    registerFacility: function(inFacility){
        inFacility.facilityID = this.facilityList.push(inFacility) - 1;
        gameUI.propagateFacility(inFacility);
    },
    constructFacility: function(facilityID){
        const desiredFacility = this.facilityList[facilityID];
        const constructResources = desiredFacility.constructionResources;
        const canConstruct = ResourceMath.validProduction(constructResources, this.worldResources);
        if(canConstruct == true){ // update this all to use the new format
            gameUI.constructFacility(desiredFacility.facilityID);
            this.updateResources("sub", constructResources);
        }else{
            alert("Cannot build.");
        }
    },
    updateResources: function(operation, adjustedAmount){
        this.worldResources;
        console.log(operation == "add");
        switch(operation){
            //________________________________________ Adds resources to the global total
            case "add":
                console.log("resources added");
                this.worldResources = ResourceMath.addResources(adjustedAmount, this.worldResources);
                break;
            //________________________________________ Subtracts resources to the global total
            case "sub":
                console.log("resources subtracted");
                this.worldResources = ResourceMath.subtractResources(adjustedAmount, this.worldResources);
                break;
        }
        
        gameUI.updateConditions(planet.listConditions(this.worldResources));
        gameUI.updateInventory(this.worldResources);
        console.log("resources updated");
        return this.worldResources;

    },
    /*produceItem: function(inItems){
        const updatedAmount = ResourceMath.addResources(this.worldResources, inItems);
        console.log(updatedAmount);
        this.updateResources(updatedAmount);
        return updatedAmount;
    },*/
};


function toggleFacility(facilityID){
    const docConstructCard = document.getElementById("docProductionFacility" + facilityID);
    const toggleButton = docConstructCard.children[0].children[0];
    let isEnabled = gameState.facilityList[facilityID].enabled;
    gameState.facilityList[facilityID].enabled = isEnabled ? false : true;
    isEnabled = !isEnabled;
    toggleButton.style = "background-image:var(--" + (isEnabled ? "greenGlossButton" : "redGlossButton") + ")";
    toggleButton.children[0].textContent = (isEnabled ? "ENABLED" : "DISABLED");
}


// Main Game init and tick


function initializeGame(){
    gameState.updateResources("add", new Map([
        ["metals", 12],
        ["minerals", 14],
        ["polymers", 10],
        ["atmosphere", 1000],
        ["water", 710],
    ]));
    window.setInterval(mainTick, tickRate * 1000);
    initPlanetRender();
}


function mainTick(){

    elapsedTime += 1;
    dynamicValue.textContent = elapsedTime;

    for(let prodFacility of gameState.facilityList){
        gameState.worldResources = prodFacility.factoryProduce();
    };

    for(let queuedResource of gameState.productionQueue){
        queuedResource.updateTile();
    }


    return 0;

};


initializeGame();