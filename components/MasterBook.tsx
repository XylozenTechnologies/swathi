"use client";
import { useState } from "react";

export default function MasterBook() {
  const [note, setNote] = useState(false);
  return (
    <section className="container book" id="master-book">
      <div className="book-card">
        <div className="book-cover" aria-hidden="true"><span>Book</span></div>
        <div className="book-body">
          <h2>Keep the Master Book</h2>
          <p className="book-lead">[Master Book title] puts the meal ideas in your kitchen for after the session.</p>
          <p className="book-inside">[What is inside: pages, meal combinations, shopping lists]</p>
          <div className="book-price">Price: [PRICE]</div>
          <button className="btn" onClick={() => setNote(true)}>Pay with Razorpay</button>
          {note && <p className="book-warn" role="status">Payment isn’t connected yet. Razorpay checkout will open here once it is set up.</p>}
          <p className="book-note">[Delivery method and timing]. See our refund policy below.</p>
        </div>
      </div>
    </section>
  );
}
