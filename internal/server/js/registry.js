let itemNum = 0;
let registryID = "";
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

        case "ArrowDown":
        case "J":
            nextItem();
            break;

        case "ArrowLeft":
        case "H":
            previousRegistry();
            break;

        case "ArrowRight":
        case "L":
            nextRegistry();
            break;

        case "ArrowUp":
        case "K":
            previousItem();
            break;

        case "ArrowLeft":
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

function clearSelectedItems() {

    const allItems = document.querySelectorAll(".registry-item");
    Array.from(allItems)
        .forEach((elem) => elem.classList.remove("active"));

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

function nextItem() {

    clearSelectedItems();
    itemNum = wrapItemNum(itemNum + 1);
    selectItem();

}

function nextRegistry() {

    clearSelectedItems();
    registryNum = wrapRegistryNum(registryNum + 1);
    selectRegistry();

}

function previousItem() {

    clearSelectedItems();
    itemNum = wrapItemNum(itemNum - 1);
    selectItem();

}

function previousRegistry() {

    clearSelectedItems();
    registryNum = wrapRegistryNum(registryNum - 1);
    selectRegistry();

}

function selectItem() {

    const items = document.querySelectorAll("#" + registryID + " .registry-item");

    if (items.length === 0) {
        itemNum = 0;
        return;
    }

    activeItem = items[itemNum];
    activeItem.classList.add("active");
    activeItem.scrollIntoView({ 
        behavior: "instant", 
        block: "start", 
        inline: "center" 
    });

}

function selectRegistry() {

    /* Reset the "active" class so we're highlighting the "current" registry */
    Array.from(document.querySelectorAll("#registries>.registry"))
        .forEach((elem) => elem.classList.remove("active"));

    /* Show the target registry */
    activeRegistry = document.querySelectorAll("#registries>.registry")[registryNum];
    activeRegistry.classList.add("active");
    activeRegistry.scrollIntoView({ 
        behavior: "instant", 
        block: "start", 
        inline: "center" 
    });

    registryID = activeRegistry.id;
    itemNum = 0;
    selectItem();

}

function wrapItemNum(num) {

    const registryID = document.querySelectorAll("#registries>.registry")[registryNum].id;
    const itemCount = document.querySelectorAll("#" + registryID + " .registry-item").length;

    /* "Loop" the items when you go past the top or bottom of the list */
    if (num >= itemCount) {

        return 0;

    } else if (num < 0) {

        return itemCount - 1;

    } else {

        return num;

    }


}

function wrapRegistryNum(num) {

    const registryCount = document.querySelectorAll("#registries>.registry").length;

    /* "Loop" the registries when you go past the first or last registry */
    if (num >= registryCount) {

        return 0;

    } else if (num < 0) {

        return registryCount - 1;

    } else {

        return num;

    }


}
