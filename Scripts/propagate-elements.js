"use strict"
//Collects facilities from facility-definitions: gameState.facilityList[]

productionTileQueue.push(new productionTile(null,"TempName",tickRate,alert,"test"));

function productionTile(queuedResources, projectName, tickDuration, produceFunc, produceArgs){
    this.queuedResources = queuedResources;
    this.projectName = projectName;
    this.tickDuration = tickDuration;
    this.produceFunc = produceFunc;
    this.addTile = function(queuedResources, projectName, tickDuration){
        
        productionTileQueue.push(this);

        let tileText = "";

        if (queuedResources){
            for (let resource of queuedResources){
                tileText += resource + "\n";
            }
        }else if(projectName){
            tileText = projectName
        }
            productionQueueContainer.innerHTML += `
                <p>
                    ${tileText}
                    <progress value="0" max="${tickDuration}">24%</progress>
                </p>
            `;        
    };
    this.updateTile = function(tickRate,tilePos){
        productionQueueContainer.children[0].firstElementChild.value += tickRate;
    };
    this.executeTiles = function(produceFunc, ...produceArgs){
        console.log("Finish this, maybe add to updateTile if possible.");
    };
    this.addTile(this.queuedResources,this.projectName,this.tickDuration);
}

