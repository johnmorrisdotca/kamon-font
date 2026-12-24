<script>
  import "@johnmorrisdotca/kamon-font";
  import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";

  let { id, label } = $props();
</script>

<span role="img" aria-label={label}>{codepoints[id].character}</span>

<style>
  span {
    font-family: "Kamon Crests", sans-serif;
    font-size: 8rem;
  }
</style>
