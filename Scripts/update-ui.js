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
        console.log(gameState.facilityList[facilityID].facilityName);

        docConstructCard.style.display = "none";
        //docConstructCard.style.height = "0px";
        docToConstruct.style.display = "block";
    },
    populateResourceToken(resourceName){
        productionQueueContainer.innerHTML +=
        `
            <section>
                ${resourceName}
                <progress value="2" max="12"></progress>
            </section>
        `
    }
 };