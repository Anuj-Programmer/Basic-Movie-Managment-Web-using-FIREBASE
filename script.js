import { initializeApp } from "https://www.gstatic.com/firebasejs/9.18.0/firebase-app.js";
    import {
      getFirestore,
      collection,
      query,
      orderBy,
      onSnapshot,
      addDoc,
      deleteDoc,
      doc,
      updateDoc
    } from "https://www.gstatic.com/firebasejs/9.18.0/firebase-firestore.js";

    // Firebase configuration
    const firebaseConfig = {
      apiKey: "AIzaSyAGJV27j_eIcXHPhDaB5U55PAP2C956f14",
      authDomain: "cs022-2408570.firebaseapp.com",
      projectId: "cs022-2408570",
      storageBucket: "cs022-2408570.appspot.com",
      messagingSenderId: "1040432460995",
      appId: "1:1040432460995:web:eec64d7cb12aee21c7de76"
    };

    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);

    let currentSort = "movie_name";
    let unsubscribe = null; // For snapshot cleanup

    const fetchData = () => {
      // Unsubscribe previous listener if exists
      if (unsubscribe) {
        unsubscribe();
      }

      const q = query(collection(db, "movies"), orderBy(currentSort));

      unsubscribe = onSnapshot(q, (snapshot) => {
        const list = document.getElementById("reviewList");
        list.innerHTML = "";
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const id = docSnap.id;
          const row = document.createElement("tr");
          row.innerHTML = `
            <td><input type="text" value="${data.movie_name}" data-field="movie_name"/></td>
            <td><input type="number" value="${data.movie_rating}" min="0" max="5" data-field="movie_rating"/></td>
            <td><input type="text" value="${data.movie_director}" data-field="movie_director"/></td>
            <td><input type="date" value="${data.movie_releaseDate}" data-field="movie_releaseDate"/></td>
            <td>
              <button class="edit-btn" data-id="${id}">Save</button>
              <button class="delete-btn" data-id="${id}">Delete</button>
            </td>
          `;
          list.appendChild(row);
        });
      });
    };

    // Initial fetch
    fetchData();

    // Add new movie
    document.getElementById("addButton").addEventListener("click", async () => {
      const movieName = document.getElementById("movieName").value.trim();
      const director = document.getElementById("director").value.trim();
      const releaseDate = document.getElementById("releaseDate").value;
      const movieRating = parseInt(document.getElementById("movieRating").value);

      if (!movieName || !director || !releaseDate || isNaN(movieRating)) {
        alert("Please fill all fields correctly.");
        return;
      }

      await addDoc(collection(db, "movies"), {
        movie_name: movieName,
        movie_rating: movieRating,
        movie_director: director,
        movie_releaseDate: releaseDate
      });

      document.getElementById("movieName").value = '';
      document.getElementById("director").value = '';
      document.getElementById("releaseDate").value = '';
      document.getElementById("movieRating").value = '';
    });

    // Edit/Delete movie
    document.getElementById("reviewList").addEventListener("click", async (e) => {
      const id = e.target.dataset.id;
      if (e.target.classList.contains("delete-btn")) {
        await deleteDoc(doc(db, "movies", id));
      } else if (e.target.classList.contains("edit-btn")) {
        const row = e.target.closest("tr");
        const inputs = row.querySelectorAll("input");
        const updates = {};
        inputs.forEach(input => {
          updates[input.dataset.field] = input.value;
        });
        updates.movie_rating = parseInt(updates.movie_rating);
        await updateDoc(doc(db, "movies", id), updates);
      }
    });

    // Change sort order
    document.getElementById("sortBy").addEventListener("change", (e) => {
      currentSort = e.target.value;
      fetchData();
    });