const form = document.getElementById('contact-form');
const bevestiging = document.getElementById('bevestiging');
/*
Met document.getElementById zoekt Javascript in de HTML naar elementen met een specifiek id:
form verwijst naar <form> op de pagina.
bevestiging verwijst naar de plek waar de status- of foutmelding verschijnt.
*/

const ENDPOINT_URL = 'https://api.web3forms.com/submit'; // is het adres waar de formuliergegevens naartoe worden gestuurd.
const ACCESS_KEY = '9a09d2c7-979e-4198-8032-0e9c2f4eb543'; // is mijn unieke sleutel zodat Web3Forms weet bij welke formulier en welke inbox dit beticht hoort.

function toonMelding(tekst, isFout = false) { // De functie voorkomt dat je steeds dezelfde regels moet herhalen wanneer er een melding op het scherm komt.
  bevestiging.hidden = false; // maakt het meldingselement zichtbaar.
  bevestiging.textContent = tekst; // zet de gewenste tekst erin.
  bevestiging.classList.toggle('melding-fout', isFout); // voegt de class melding-fout toe als isFout true is, en haalt hem weg als isFout false is.
}

form.addEventListener('submit', async (event) => { // wacht tot de gebruiker het formulier verstuurt
  event.preventDefault(); //stopt het standaartgedrag van de browser, zodat Javascript eerst zelf de invoer kan controleren en versturen.
  // async geeft aan dat we binnen deze functie await kunnen gebruiken om te wachten op een antwoord van het netwerk. 

  const naam = document.getElementById('naam').value.trim();
  const email = document.getElementById('email').value.trim();
  const bericht = document.getElementById('bericht').value.trim();
  /*
  .value haalt de ingetypte tekst uit het veld.
  .trim() verwijdert overbodige spaties aan het begin en eind.
  */
  const emailGeldig = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); // controleert mer een patroon of het e-mailadres een tekstdeel, een @, een domein en punt met extensie bevat.
  if (naam.length < 2 || !emailGeldig || !bericht) {
    toonMelding(
      'Vul een geldige naam, een geldig e-mailadres en een bericht in.',
      true
    );
    return;
  }
/*
De if-voorwaarde kijkt of de naam kroter ris dan 2 tekens, of hhet e-maildres ongeldig is, of het bericht leeg is.
De || betekent of: als minstens één van die dingen mis is, toont de code een foutmelding (true) en stopt de functie direct met return.
*/

  toonMelding('Je bericht wordt verstuurd...');

  try {
    const response = await fetch(ENDPOINT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        name: naam,
        email: email,
        message: bericht,
        subject: `Gamecraft contactbericht van ${naam}`,
      }),
    });

    const data = await response.json();

    if (response.ok && data.success) {
      form.reset();
      toonMelding(
        `Bedankt ${naam}! Je bericht is verzonden naar Gamecraft.`,
        false
      );
    } else {
      toonMelding(
        'Het versturen is niet gelukt. Controleer je Access Key of probeer het opnieuw.',
        true
      );
    }
  } catch (error) {
    toonMelding(
      'Er ging iets mis met de verbinding. Controleer je internet of probeer het later opnieuw.',
      true
    );
  }
});
/*
Eerst krijgt de bezoeker te zien dat het bericht wordt verstuurd.
fetch(...) stuurt een POST-verzoek naar Web3Forms. Met JSON.stringify(...) wordt Javascript-boject omgezet naar JSON-tekst.
await respone.json() leest het antwoord van Web3Forms uit als een Javascript-object(data)
Als het HTTP-verzoek geslaagd is (reponse.ok) en Web3Forms aangeeft dat het gelukt is (data.success), maakt form.reset() de formuliervelden leeg en toont toonMelding een bedankbericht.
Anders krijgt de gebruiker een foutmelding te zien. Valt de netwerkverbinding helemaal weg, dan vagt catch (error) dat op met een verbindingsmelding.
*/