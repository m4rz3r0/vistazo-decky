# Vistazo

**Vistazo** es un plugin de [Decky Loader](https://decky.xyz) para Steam Deck, oscuro y con criterio propio: un
inicio por estanterías, la ficha de cada juego de un vistazo y sonidos suaves.

[Read in English](README.md)

![Vistazo en una Steam Deck: el inicio, la ficha de un juego y los ajustes](docs/screenshots/vistazo-es.webp)

## Inicio

El juego elegido llena la pantalla con su arte. Debajo, tus juegos en estanterías: instalados, retro y
cualquiera de tus colecciones de Steam. <kbd>L1</kbd> <kbd>R1</kbd> pasan de una a otra (con teclado, <kbd>Re Pág</kbd> <kbd>Av Pág</kbd>, o las propias de Steam, <kbd>F6</kbd> <kbd>F7</kbd>), <kbd>A</kbd> juega, <kbd>X</kbd> abre la ficha y <kbd>Y</kbd> la biblioteca.

En un PC también va con ratón: lo que queda bajo el puntero se selecciona, un clic hace lo mismo que <kbd>A</kbd>, la rueda
recorre la estantería, un clic en su nombre la abre y el botón derecho saca las opciones del juego: ficha, tienda, Workshop
y desinstalar (con mando, el botón de menú). Con teclado, <kbd>Inicio</kbd> y <kbd>Fin</kbd> van a los extremos, una letra
salta al siguiente juego que empieza por ella y <kbd>Supr</kbd> lo desinstala, preguntando antes.

## Ficha

Logros, datos y los veredictos de Deck y ProtonDB en la primera pantalla, sin pestañas. <kbd>A</kbd> sobre los logros abre
la lista completa. <kbd>X</kbd> abre la página de la tienda e <kbd>Y</kbd> el Workshop, si lo tiene (con teclado, <kbd>F3</kbd> y
<kbd>F4</kbd>), y la papelera, junto a los ajustes, desinstala el juego.

Los juegos retro de [RomM](https://github.com/rommapp/romm) tienen la misma ficha, tanto si su entrada la crea el
complemento de RomM de Vistazo como si viene de [Tender](https://github.com/danielcopper/romm-tender). Con el
complemento de RomM, los logros que acabas de conseguir salen nada más cerrar el juego.

## Complementos

Vistazo es el aspecto. Lo que sabe más allá de Steam viene de complementos: plugins de Decky aparte que solo instala
quien los quiere, para que nadie lleve código que no usa. Los ajustes de Vistazo los listan y Decky los instala,
preguntando antes.

- **RomM** — juegos de RomM descargados e iniciados con RetroDECK, con las partidas al día y los logros nada más
  cerrar el juego. En un PC que retransmite con [Punktfunk](https://punktfunk.unom.io), salen también en su
  biblioteca.
- **GeForce NOW** — un botón en la ficha de un juego de Steam para jugarlo en la nube, cuando el servicio de Nvidia
  lo ofrece.

## Sonidos

Cada sonido de los menús pasa a ser un tono corto y suave, generado por el plugin y reproducido por la salida de
Steam.

## Tema

Vistazo trae **Obsidiana**, un tema para toda la consola: negro puro para la pantalla OLED, un color vivo
para lo que se puede pulsar y movimiento que sigue al mando. Con [CSS Loader](https://deckthemes.com) de la
tienda de Decky instalado, Vistazo lo añade y lo activa la primera vez. Elige lima, fucsia, azul o blanco,
texto grande y movimiento en los ajustes de Vistazo. Ahí también, la forma de tu foto en la barra superior: redonda
(así viene), con las esquinas redondeadas o como la muestra Steam (esto funciona también sin el tema).

## Ajustes

Pulsa <img src="docs/icons/menu.svg" height="16" alt="···"> y abre <img src="docs/icons/plug.svg" height="16" alt="Decky"> **Decky**, luego **Vistazo**. Por orden: **Inicio y fichas**
(intercambiar <kbd>A</kbd> y <kbd>X</kbd>, elegir tus estanterías y la nota de ProtonDB), **Aspecto** (tema y foto), una
fila con los ajustes de cada complemento que tengas e **Instalar o actualizar** (tu versión, la nueva cuando la hay y los
complementos). Los cambios se aplican al momento. El inicio, las fichas, los tonos suaves
y el aviso de versiones nuevas van siempre activados.

## Instalar

1. Pulsa <img src="docs/icons/menu.svg" height="16" alt="···">, abre <img src="docs/icons/plug.svg" height="16" alt="Decky"> **Decky** y toca <img src="docs/icons/gear.svg" height="16" alt="⚙">. En **General**, activa **Modo desarrollador**.
2. En **Desarrollador**, elige **Instalar plugin desde URL** y escribe:

   ```
   https://github.com/m4rz3r0/vistazo-decky/releases/latest/download/Vistazo.zip
   ```

3. Confirma. El nuevo inicio aparece la próxima vez que vuelvas a Inicio.

Para actualizar, abre Vistazo en el menú de acceso rápido: su última fila, **Instalar o actualizar**, avisa cuando hay una versión nueva, y dentro un botón la instala. Para quitarlo, entra en <img src="docs/icons/gear.svg" height="16" alt="⚙"> **Plugins**.

## Privacidad

Todo sale de Steam en la Deck. La nota de ProtonDB se pide a `protondb.com` solo con el número del juego, y se
puede desactivar. Una vez al día Vistazo pregunta a `api.github.com` si hay una versión nueva, sin enviar nada
sobre ti. Al abrir el apartado de complementos se lee su lista del repositorio de Vistazo
en GitHub. Con quién habla cada complemento es cosa suya y lo dice su propia página. Sin telemetría.

## Compilar

```bash
pnpm install && ./pack.sh    # out/Vistazo.zip
```

BSD de 3 cláusulas. El compilado incluye `@decky/ui` y `@decky/api` (LGPL-2.1).
