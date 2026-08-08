"use strict"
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
            case(condAtmo >= 1050):
                conditionsList = "Excessive Atmosphere"
            case(condAtmo >= 950):
                conditionsList = "Ideal Atmosphere"
                break;
            case (condAtmo >= 50):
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
            case(condWater >= 750):
                conditionsList += "\n\nExcessive Surface Water";
                break;
            case(condWater >= 550):
                conditionsList += "\n\nHigh Surface Water Content";
                break;
            case(condWater >= 450):
                conditionsList += "\n\nIdeal Surface Water";
                break;
            case(condWater >= 200):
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


let worldResources = resourcesCollectionMap;
//let facilityList = [];
let productionTileQueue = [];


function ProductionFacility(enabled, tickFrequency, facilityName, description, constructionResources, requiredResources, generatedResources) {
    this.enabled = enabled ?? true;
    this.tickFrequency = tickFrequency / tickRate ?? 12 / tickRate;
    this.tickValue = 0;
    this.facilityName = facilityName ?? "Placeholder Facility Name";
    this.description = description ?? "Placeholder Facility Desc.";
    this.constructionResources = constructionResources ?? null;
    this.requiredResources = requiredResources ?? null;
    this.generatedResources = generatedResources ?? null;
    this.facilityID = 0;
    this.factoryProduce = function(inGlobalResources){
        const objProperties = inGlobalResources.keys();
        let generatedAmount = new Map();
        let productionOccured = false;
        if((this.enabled && this.tickValue < this.tickFrequency)){
            this.tickValue += 1;
        }else if(this.enabled){
            for (let resource of objProperties){
                generatedAmount.set(resource, ((inGlobalResources.get(resource) ?? 0) - (this.requiredResources.get(resource) ?? 0) + (this.generatedResources.get(resource) ?? 0)));

            };
            this.tickValue = 0;
            if (generatedAmount.values().every(this.validProduction)){
                for (let resource of generatedAmount.keys()){
                    inGlobalResources.set(resource, generatedAmount.get(resource));
                }
                productionOccured = true;
            }else{
                toggleFacility(this.facilityID);
            };
        };
        if(productionOccured){
            gameState.produceItem(inGlobalResources);
        }
        return inGlobalResources;
    };
    this.validProduction = function(resource){
        return resource >= 0;
    };
    gameState.registerFacility(this);
};


const gameState = {
    facilityList: [],
    registerFacility: function(inFacility){
        inFacility.facilityID = this.facilityList.push(inFacility) - 1;
        gameUI.propagateFacility(inFacility);
    },
    constructFacility: function(facilityID){
        const desiredFacility = this.facilityList[facilityID];
        const constructRequiredResources = Array.from(desiredFacility.constructionResources.keys());
        let canConstruct = true;
        console.log(constructRequiredResources);
        if(constructRequiredResources.length > 0){
            for(let resource of constructRequiredResources){
                console.log(resource);
                if(worldResources.get(resource) - desiredFacility.constructionResources.get(resource) < 0 ){
                    canConstruct = false;
                }
            }
        }
        if(canConstruct == true){
            if(constructRequiredResources.size > 0){
                for(let resource of constructRequiredResources){
                    worldResources.set(resource, worldResources.get(resource) - constructRequiredResources.get(resource));
                }
            }
            gameUI.constructFacility(desiredFacility.facilityID);
        }else{
            alert("Cannot build.");
        }
    },
    updateResources: function(inGlobalResources){
        gameUI.updateConditions(planet.listConditions(inGlobalResources));
        gameUI.updateInventory(inGlobalResources);
    },
    produceItem: function(inItems){
        this.updateResources(inItems);
    },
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
    gameState.updateResources(worldResources);
    window.setInterval(mainTick, tickRate * 1000);
    initPlanetRender();
}


function mainTick(){

    elapsedTime += 1;
    dynamicValue.textContent = elapsedTime;

    for(let prodFacility of gameState.facilityList){
        worldResources = prodFacility.factoryProduce(worldResources);
    };

    for(let tile of productionTileQueue){
        tile.updateTile(tickRate);
    }
    //productionTile.executeTiles();

    return 0;

};


initializeGame();