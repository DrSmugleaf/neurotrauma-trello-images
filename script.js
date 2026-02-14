// ==UserScript==
// @name         Neurotrauma Trello Images
// @namespace    http://tampermonkey.net/
// @version      2026-02-13
// @description  Downloads images and generates headers from a list of Trello cards for the Neurotrauma Trello wiki. You will need to scroll through the cards in order to load them before downloading their images.
// @author       DrSmugleaf
// @match        https://trello.com/b/*/*
// @grant        GM_registerMenuCommand
// @grant        GM_download
// @grant        GM_setClipboard
// ==/UserScript==

'use strict';
GM_registerMenuCommand('Download Images', function() {
    downloadImages();
});

GM_registerMenuCommand('Generate Headers', function() {
    generateHeaders();
});

function downloadImages()
{
    const divs = document.querySelectorAll("#board > li > div > ol > li > div > div > div.LqgHiubcZnMWmo");
    for (const div of divs)
    {
        const url = div.style["background-image"].replace("url(\"", "").replace("\")");
        const text = div.parentElement.querySelector("a").innerText;
        GM_download(url, text);
    }
}

function generateHeaders()
{
    const toCopy = ["Symptoms", "Head/Brain", "Lungs", "Heart", "Torso", "Extremities", "Bones", "Any bodypart", "Blood", "Surgery", "Procedures", "Items"];
    const lists = document.querySelectorAll("li > div > div > div > h2 > button > span");
    const extensionRegex = /\.(\w+)\"\)$/;
    const listMap = new Map();
    for (const list of lists)
    {
        if (!toCopy.includes(list.innerText))
        {
            continue;
        }

        const elements = [];
        for (const element of list.parentElement.parentElement.parentElement.parentElement.parentElement.querySelectorAll("ol > li > div > div > div.LqgHiubcZnMWmo"))
        {
            const url = extensionRegex.exec(element.style["background-image"])[1];
            const text = element.parentElement.querySelector("a").innerText;
            elements.push([text, url]);
        }

        elements.sort();
        listMap.set(list.innerText, elements);
    }

    const headers = [];
    let clipboard = "";
    for (const list of listMap)
    {
        list[1].sort();
        clipboard += `${list[0]}\n`;
        for (const header of list[1])
        {
            clipboard += `![[Neurotrauma/Images/${header[0]}.${header[1]}|center|32x32]] ${header[0]}\n`;
        }

        clipboard += `\n`;
    }

    GM_setClipboard(clipboard);
}
