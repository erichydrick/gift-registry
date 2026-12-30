let itemNum = 0;
let registryID = "";
let registryNum = 0;

document.addEventListener("keyup", (evt) => {

    /* 
     * Ignore the keyboard shortcuts if you're in an input field.
     */
    if (document.activeElement.tagName?.toLowerCase() === "input") {
        return;
    }

    switch (evt.key) {

        case "ArrowDown":
        case "J":
        case "j":
            nextItem();
            break;

        case "ArrowLeft":
        case "H":
        case "h":
            previousRegistry();
            break;

        case "ArrowRight":
        case "L":
        case "l":
            nextRegistry();
            break;

        case "ArrowUp":
        case "K":
        case "k":
            previousItem();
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
    const itemList = document.querySelectorAll("#item-list-" + id);

    /*
     * Yes I could use the falsey !itemList - this is just easier to read
     * because it doesn't hide the ! character between parenthesis and text.
     */
    if (itemList.length < 1) {

        /* 
         * Re-show the "nothing requested" message if you cancel on the first request
         */
        const nothingWantedMsg = document.getElementById("registry-" + id + "-nothing-wanted-msg");
        if (nothingWantedMsg) {

            nothingWantedMsg.hidden = false;

        }

    } else {

        document.getElementById("item-list-" + id).hidden = false;

    }

}

function clearSelectedItems() {

    const allItems = document.querySelectorAll(".registry-item");
    Array.from(allItems)
        .forEach((elem) => elem.classList.remove("active"));

}

function showForm(id) {

    /* Show the request item form */
    // document.getElementById("item-list-" + id).hidden = false;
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
        block: "nearest", 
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
        block: "nearest", 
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
