<template>
  <section class="readme">
    <p>
      TutorFlow to aplikacja do zarządzania korepetycjami. Uczniowie znajdują
      korepetytorów i rezerwują lekcje, a korepetytorzy ustalają swoją
      dostępność i stawki.
    </p>

    <h2>Dla ucznia</h2>
    <ul>
      <li>wyszukiwanie korepetytorów po przedmiocie, cenie i wolnych terminach</li>
      <li>rezerwowanie, przekładanie i odwoływanie lekcji</li>
      <li>opłacanie lekcji z wirtualnego salda</li>
    </ul>

    <h2>Dla korepetytora</h2>
    <ul>
      <li>ustalanie cotygodniowej dostępności</li>
      <li>wybór przedmiotów i stawek za godzinę</li>
      <li>harmonogram i historia lekcji</li>
    </ul>
  </section>
</template>

<style scoped>
.readme {
  max-width: 640px;
  margin: 0 auto;
  padding: 0 20px 32px;
  text-align: left;
}

h2 {
  margin-top: 24px;
}

ul {
  margin: 0;
  padding-left: 20px;
}
</style>
