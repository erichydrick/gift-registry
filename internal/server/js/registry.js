let registryNum = 0; 

document.addEventListener("keyup", (evt) => {

    /* 
     * Navigation keybinds require the shift AND control modifiers. 
     * Using === false instead of a leading because with parentheses this is 
     * just easier to read
     */
    if ((evt.shiftKey && evt.ctrlKey) === false) {
        return;
    }

    switch (evt.key) {

        case "ArrowLeft":
        case "H": 
            previousRegistry();
            break;

        case "ArrowRight":
        case "L": 
            nextRegistry();
            break;

        default: 
            break;

    }

})

function cancelRequest(id) {

    /* Reset the request item form */
    document.getElementById("new-item-form-" + id).reset();

    /* Hide the form's div and show the request item button */
    document.getElementById("new-item-" + id).hidden = true; 
    document.getElementById("register-gift-btn-" + id).hidden = false;

    /* Re-hide the headers if there isn't an existing item */
    const listHeaders = document.getElementById("list-table-" + id); 
    if (!listHeaders) {

        document.getElementById("item-list-" + id).hidden = true;
        document.getElementById("registry-" + id + "-nothing-wanted-msg").hidden = false;

    }

}

function showForm(id) {

    /* Show the request item form */
    document.getElementById("item-list-" + id).hidden = false;
    document.getElementById("new-item-" + id).hidden = false;

    /* Hide the request item button */
    document.getElementById("register-gift-btn-" + id).hidden = true;

    /* Hide the nothing wanted message if it was showing */
    const notWantedMsg = document.getElementById("registry-" + id + "-nothing-wanted-msg");
    if (notWantedMsg) {

        notWantedMsg.hidden = true;

    }

}

function nextRegistry() {
   
    registryNum = wrapRegistryNum(registryNum + 1);
    showRegistry(); 

}

function previousRegistry() {
  
    registryNum = wrapRegistryNum(registryNum - 1);
    showRegistry(); 

}

function showRegistry() {

    /* Show the target registry */
    document.querySelectorAll("#registries>.registry")[registryNum].scrollIntoView();

}

function wrapRegistryNum(num) {

    const registryCount = document.querySelectorAll("#registries>.registry").length;
    
    /* "Loop" the registries when you go past an "edge" */
    if (num >= registryCount) {

        return 0;

    } else if (num < 0) {

        return registryCount - 1;

    } else { 

        return num;

    }
    

}
