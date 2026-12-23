/* Mon Agenda V214 SYNC MOBILE */
/* Developpement : Philippe CONVERS */
/* Decembre 2026 */

const CACHE_NAME = "mon-agenda-v214";

const FILES = [
    "./index.html",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];

// INSTALLATION

self.addEventListener("install", event => {

    event.waitUntil(

        caches.open(CACHE_NAME)

            .then(cache => cache.addAll(

                FILES.map(file =>

                    new Request(file, {cache: "reload"})

                )

            ))

            .then(() => self.skipWaiting())

    );

});

// ACTIVATION

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys().then(keys =>

            Promise.all(

                keys.filter(key =>

                    key.startsWith("mon-agenda-") &&

                    key !== CACHE_NAME

                ).map(key => caches.delete(key))

            )

        ).then(() => self.clients.claim())

    );

});

// GESTION DES CONNEXIONS

self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") return;

    if (new URL(event.request.url).origin !==
        self.location.origin) return;

    // Chargement de l'agenda

    if (event.request.mode === "navigate") {

        event.respondWith(

            fetch(event.request)

                .then(async response => {

                    if (response.ok &&

                        new URL(event.request.url).pathname ===

                        new URL("./index.html",
                            self.registration.scope).pathname) {

                        const cache = await caches.open(CACHE_NAME);

                        await cache.put(

                            "./index.html",

                            response.clone()

                        ).catch(() => {});

                    }

                    return response;

                })

                .catch(async () => {

                    const cache = await caches.open(CACHE_NAME);

                    return await cache.match("./index.html") ||

                        Response.error();

                })

        );

        return;

    }

    // Ressources locales

    event.respondWith(

        caches.open(CACHE_NAME).then(async cache =>

            await cache.match(event.request) ||

            fetch(event.request)

        )

    );

});

// FIN DU PROGRAMME V214