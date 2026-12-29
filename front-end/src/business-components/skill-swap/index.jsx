import React, { useState } from "react";
import { Button } from "../../shared-components";
import { formData } from "../../utils";
import styles from "./style.module.css";

export default function SkillSwap() {
  const [invite, setInvite] = useState("");
  const [status, setStatus] = useState("");

  function createInvite(event) {
    const { teach, learn } = formData(event);
    setInvite(`Want to swap skills? I can help you with ${teach.trim()} and would love your help with ${learn.trim()}. How about 30 minutes each? Let me know when you're free.`);
  }

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(invite);
      setStatus("Invitation copied.");
    } catch {
      setStatus("Select the invitation above and copy it manually.");
    }
  }

  return (
    <section className={styles.swap}>
      <h2>Skill Swap</h2>
      <p>Teach a skill and learn another. Create an invitation to share with a friend or classmate.</p>
      <form onSubmit={createInvite} onChange={() => { setInvite(""); setStatus(""); }}>
        <div>What can you teach?</div>
        <input aria-label="Skill to teach" name="teach" placeholder="e.g. React" required pattern=".*\S.*" />
        <div>What would you like to learn?</div>
        <input aria-label="Skill to learn" name="learn" placeholder="e.g. UI design" required pattern=".*\S.*" />
        <Button>Create invitation</Button>
      </form>
      {invite && (
        <div className={styles.invite}>
          <div>{invite}</div>
          <Button onClick={copyInvite}>Copy invitation</Button>
          <div role="status">{status}</div>
        </div>
      )}
    </section>
  );
}
