import "@angular/compiler";
import { Component } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

@Component({
  selector: "app-crest",
  template: `<span role="img" aria-label="Three hollyhock leaves">{{ character }}</span>`,
  styles: `
    span { font-family: "Kamon Crests", sans-serif; font-size: 8rem; }
  `,
})
class CrestComponent {
  character = codepoints["mitsuba-aoi"].character;
}

bootstrapApplication(CrestComponent);
