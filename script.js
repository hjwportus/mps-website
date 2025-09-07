const logTypeSelect = document.getElementById("logType");
const logForm = document.getElementById("logForm");
const extraFields = document.getElementById("extraFields");
const embedPreview = document.getElementById("embedPreview");

// ⚠️ Replace with your Discord Webhook URL
const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/1414180731839582339/2mNeuEWWxncS86CyGUprs1P-yGws1-r7Lq9hT6LpfXg0tzN65o6MG2dGHSCWuIem2xJe";

logTypeSelect.addEventListener("change", () => {
  const type = logTypeSelect.value;
  extraFields.innerHTML = "";

  if (type === "arrest") {
    extraFields.innerHTML = `
      <div class="form-group">
        <label>Reason for Arrest:</label>
        <textarea name="reasonArrest" required></textarea>
      </div>
      <div class="form-group">
        <label>Weapon Used:</label>
        <textarea name="weaponUsed"></textarea>
      </div>
    `;
    logForm.classList.remove("hidden");
  } else if (type === "traffic") {
    extraFields.innerHTML = `
      <div class="form-group">
        <label>Reason for Traffic Stop:</label>
        <textarea name="reasonTraffic" required></textarea>
      </div>
    `;
    logForm.classList.remove("hidden");
  } else {
    logForm.classList.add("hidden");
  }
});

logForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(logForm);
  const officerName = formData.get("officerName");
  const suspectName = formData.get("suspectName");
  const reasonArrest = formData.get("reasonArrest");
  const reasonTraffic = formData.get("reasonTraffic");
  const weaponUsed = formData.get("weaponUsed");

  // Build embed JSON
  const embed = {
    title: logTypeSelect.value === "arrest" ? "🚔 Arrest Log" : "🚨 Traffic Stop Log",
    color: 0x5865F2, // Default Discord blurple
    fields: [
      { name: "Officer Name", value: officerName || "N/A", inline: false },
      { name: "Suspect Name", value: suspectName || "N/A", inline: false },
    ],
    footer: { text: "Metropolitan Police Logging System" },
    timestamp: new Date().toISOString()
  };

  if (reasonArrest) embed.fields.push({ name: "Reason for Arrest", value: reasonArrest, inline: false });
  if (reasonTraffic) embed.fields.push({ name: "Reason for Traffic Stop", value: reasonTraffic, inline: false });
  if (weaponUsed) embed.fields.push({ name: "Weapon Used", value: weaponUsed, inline: false });

  // Send to Discord webhook
  await sendToDiscord(embed);

  // Show local preview too
  showPreview(officerName, suspectName, reasonArrest, reasonTraffic, weaponUsed);
});

// Function to POST embed to webhook
async function sendToDiscord(embed) {
  try {
    const payload = {
      content: "<@&1414181969096478823>", // Replace with your role ID to ping
      embeds: [embed]
    };

    const res = await fetch(DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      alert("✅ Log successfully sent to Discord!");
    } else {
      alert("⚠️ Failed to send log. Check webhook URL.");
    }
  } catch (err) {
    console.error("Error sending to Discord:", err);
    alert("⚠️ Error sending to Discord. Check console.");
  }
}

// Local preview box (cleaned — no Approve/Deny buttons)
function showPreview(officerName, suspectName, reasonArrest, reasonTraffic, weaponUsed) {
  let embedHTML = `
    <div class="embed" id="embedBox">
      <h3>${logTypeSelect.value === "arrest" ? "Arrest Log" : "Traffic Stop Log"}</h3>
      <p><strong>Officer Name:</strong> ${officerName}</p>
      <p><strong>Suspect Name:</strong> ${suspectName}</p>
  `;

  if (reasonArrest) embedHTML += `<p><strong>Reason for Arrest:</strong> ${reasonArrest}</p>`;
  if (reasonTraffic) embedHTML += `<p><strong>Reason for Traffic Stop:</strong> ${reasonTraffic}</p>`;
  if (weaponUsed) embedHTML += `<p><strong>Weapon Used:</strong> ${weaponUsed}</p>`;

  embedHTML += `</div>`;

  embedPreview.innerHTML = embedHTML;
  embedPreview.classList.remove("hidden");
}
