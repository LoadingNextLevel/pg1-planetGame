"use strict";

let symbolMap = new Map([
    ["metals", "🪨"],
    ["minerals", "💎"],
    ["polymers", "🧪"],
    ["energy", "🔋"],
    ["water", "💧"],
    ["atmosphere", "☁️"],
    ["biomass", "🌱"],
    ["pollution", "⚠️"],
    [undefined, "❓"]
]);

const gameUI = {
    resourceInventoryText: document.getElementById("resourceInventoryDisplay"),
    planetConditionsText: document.getElementById("planetConditions"),
    facilityContainer: document.getElementById("facilityContainer"),
    constructFacilityContainer: document.getElementById("constructFacilityContainer"),
    constructProjectContainer: document.getElementById("constructProjectContainer"),
    productionQueueContainer: document.getElementById("productionQueueContainer"),
    updateInventory: function(inResources){
        this.resourceInventoryText.textContent = 
            "Metals: " + inResources.get("metals") + " || " +
            "Minerals: " + inResources.get("minerals") + " || " +
            "Polymers: " + inResources.get("polymers") + " || " +
            "Energy: " + inResources.get("energy") + " || " +
            "Water: " + inResources.get("water");
    },
    updateConditions: function(inConditions){
        this.planetConditionsText.innerText = inConditions;
    },
    propagateFacility: function(inFacility){
        let requiredResources = "";
        let generatedResources = "";
        let constructionResources = "<br/>Build Cost:<br/>";
        for (let resource of inFacility.requiredResources.keys()){requiredResources += "-" + inFacility.requiredResources.get(resource) + " " + resource + "\n"};
        for (let resource of inFacility.generatedResources.keys()){generatedResources += "+" + inFacility.generatedResources.get(resource) + " " + resource + "\n"};
        for (let resource of inFacility.constructionResources.keys()){constructionResources += inFacility.constructionResources.get(resource) + " " + resource + "<br/>"};
        this.facilityContainer.innerHTML += `
            <details style="display:none;" id="docProductionFacility${inFacility.facilityID}">
                <summary>
                    ${inFacility.facilityName}
                    <button type="button" class="facility" onclick = "toggleFacility(${inFacility.facilityID})" style="background-image:var(--${inFacility.enabled ? "greenGlossButton" : "redGlossButton"})"><span>${inFacility.enabled ? "ENABLED" : "DISABLED"}</span></button>
                </summary>
                    <section>
                        Requires:
                        ${requiredResources}
                        Generates:
                        ${generatedResources}
                        ${inFacility.description}
                    </section>
            </details>
            `;

        this.constructFacilityContainer.innerHTML += `
            <section title="${inFacility.description}" id="docConstructFacility${inFacility.facilityID}">
                ${inFacility.facilityName}
                <button type="button" onclick="gameState.constructFacility(${inFacility.facilityID})" title="Build"><span>BUILD</span></button>
                <caption>${constructionResources == "<br/>Build Cost:<br/>" ? "No Cost to build." : constructionResources}</caption>
            </section>
        `
    },
    //______________________________________________________________Construct Facility Function PLZ FINISH
    constructFacility: function(facilityID){
        const docConstructCard = document.getElementById("docConstructFacility" + facilityID);
        const docToConstruct = document.getElementById("docProductionFacility" + facilityID);

        docConstructCard.style.display = "none";
        //docConstructCard.style.height = "0px";
        docToConstruct.style.display = "block";
    },
    populateResourceTile(resourceName, lifespan){
        gameState.productionQueue.add(new resourceTile(resourceName, lifespan, this.productionQueueContainer));
    }
};

function resourceTile(resourceType, lifespan, parentContainer){
    this.resourceType = resourceType ?? undefined;
    this.resourceIcon = symbolMap.get(resourceType);
    this.lifespan = lifespan;
    this.age = 0;
    this.parentContainer = parentContainer;
    this.uiElement = undefined;
    //using const since this is only called inside resourceTile on creation // otherwise i'd use this still
    const spawnSelf = () => {
        this.uiElement = document.createElement("object");
        this.uiElement.innerText = this.resourceIcon;
        parentContainer.appendChild(this.uiElement);
    };
    this.updateTile = () => {
        if(this.age < this.lifespan){
            this.age += 1;
            // This works... but do I want to normalize it? So that the transition in/out is consistent irrespective of the lifespan of the tile?
            const interpolation = Math.pow(Math.sin(this.age/this.lifespan * 3.1415),0.125);
            this.uiElement.style.scale = interpolation;
        }else{
            this.uiElement.remove();
            gameState.productionQueue.delete(this);
            let generatedResource = new Map([[this.resourceType, 1]]);
            gameState.updateResources("add", generatedResource);
        }
    };
    spawnSelf();
};