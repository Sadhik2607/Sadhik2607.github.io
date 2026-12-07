"use strict";
const form = document.querySelector("#brief-form");
const channel = document.querySelector("#channel");
const output = document.querySelector("#brief-output");
const status = document.querySelector("#status");
document.querySelectorAll("[data-channel]").forEach(link => link.addEventListener("click", () => {
  channel.value = link.dataset.channel;
  status.textContent = "Selected channel: " + channel.value;
}));
form.addEventListener("submit", event => {
  event.preventDefault();
  const clean = id => form.querySelector("#" + id).value.trim();
  if (!clean("location") || !clean("goal")) {
    status.textContent = "Enter a campaign area and a goal.";
    document.querySelector(!clean("location") ? "#location" : "#goal").focus();
    return;
  }
  output.value = [
    "DECCAN AD HOUSE / CAMPAIGN BRIEF",
    "",
    "Business: " + (clean("business") || "To confirm"),
    "Campaign area: " + clean("location"),
    "Channel: " + clean("channel"),
    "Target timing: " + (clean("timing") || "To confirm"),
    "",
    "CAMPAIGN GOAL",
    clean("goal"),
    "",
    "NEXT TO CONFIRM",
    "Target audience, budget, deliverables, placement availability and success measures."
  ].join("\n");
  document.querySelector("#result").hidden = false;
  output.focus();
  status.textContent = "Your brief is ready to copy or download.";
});
document.querySelector("#copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.value);
    status.textContent = "Brief copied.";
  } catch {
    output.focus();
    output.select();
    status.textContent = "Brief selected. Use your device’s Copy command.";
  }
});
document.querySelector("#download").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([output.value], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "deccan-ad-house-campaign-brief.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = "Brief download started.";
});

document.querySelector("#brief-controls").disabled = false;
