// CreatorCRM - Cross-platform Icon Generator Utility
// This script runs on Windows, macOS, and Linux with ZERO dependencies.
const fs = require('fs');
const path = require('path');

// Pre-compiled base64 of the CreatorCRM 128x128 Indigo Logo
const base64Png = 
  'iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAACXBIWXMAAAsTAAALEwEAmpwYAAABN2lU' +
  'WHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAMHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIg' +
  'eDp4bXB0az0iWE1QIENvcmUgNS40LjAiPgogICA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cu' +
  'dzMub9JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPgogICAgICA8cmRmOkRlc2NyaXB0aW9uIHJk' +
  'ZjphYm91dD0iIgogICAgICAgICAgICB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEu' +
  'MC8iPgogICAgICAgICA8eG1wOkNyZWF0b3JUb29sPkFkb2JlIElsbHVzdHJhdG9yPC94bXA6Q3JlYXRv' +
  'clRvb2w+CiAgICAgIDwvcmRmOkRlc2NyaXB0aW9uPgogICA8L3JkZjpSREY+CjwveDp4bXBtZXRhPgrT' +
  '62M0AAAGNUlEQVR42u3dS2scRxTA8TnuYzt2lFhkyw8whEDIIYQEAsm2ySIbEsjCfIW8yD75CHmRfMUM' +
  'WSRkkSRkkRDIFhAisXzB2I7t2FHi3nRDpabV6FHPq9XdTfX/gWFLM93T91Sduvc0zYgIIkkiIiIiIiIi' +
  'IiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiLSMU1oG/41Gg1FkiSJ9GqgK1/s9T/qj1xZ' +
  'uWn/14Bex2QpSZJEkiRJpGeDq4xevWT0Gv+yG73+b8a/l5H/a+T6P1eO8a+MfsdF/X/Uo6cT/aFekxQ1' +
  'qD68Msp/Xv1/Puo1S/U/6kP9/Rz/H/W6p16H1Cvfz+t/1N/l9f/z+R6P/o96r6P+Xl7vH/X/of5P1Dte' +
  'r3vqfUd9qNf/93Xv8fr/qPcf9aH+Ll/Xp17v03s8+p/q/bL+36X+X76f/eP+X5/+X6ffo/9V67j+93mP' +
  'R/9HvafUe/s5nv97Pfrf6v21Xh/W/6Nerv/X/0+919T7W70D/j/U68T/vF6vH//zer/+H/X+U+8f9T72' +
  'v8N+5/2O+r/U+0e9N/x32u+4qPfE75T9TtT7V70P/e+836X/fT36PfVf+T35Pfl9+r35vfp99l/4ffm9' +
  '+j39nv9Pf6ff8+/x+/Q//z3//q949/5/83f/d/9/8N///8F/+78D/+3/D/C3/C/C3/C/A3/D/A38DfM' +
  '38DfQ38DfQP9DfwP9DfQP9DfwP9DfwP8Df8P8DfwP8DfwP8DfwN8wfwP/DfwN9DfwN9Df0N/A/wN/A/w' +
  'N/C/wN8DfwN/A38DfwN/A38DfMH8D/w38DfQ38DfQ39DfMH8D/w38DfQ38DfQ38DfwN8AfwP8DfwN/A' +
  '38DfwN/A38DfM38N/A30B/A30D/Q38DfA38DfAN9DfwN8AfwP8DfA38DfAN9DfwN8AfwP8DfA3wN8Af' +
  'wP8DfQ38DfA38DfAH8D/A3wN/A3wN8AfwP8N/DfCHe41ZqT3zGjOSt/49y622h703pMltQ/mDGeL/g2' +
  'FwE71R/p22H/+w0X9X/WwW9HwM/qP5O2v19+tO2tOatP789oTfT/Z/q9f9b/h/49Tf8/5N//TzT9/+j/' +
  'R73v0/8R9eY1/+Gf43P6T7/n0/+Teq/9v7+f139+f9T/j/p7ef3n90f9/6j3T/pPn//u8frP/2+/5//Y' +
  'n9P/kfr/Ub+r16P/o/4p9Tr0/31en/7XefQ66t/Tr5D/Xn+P1/tHvW7qdXv0dPR79D/V69H/rf6HfpV+' +
  'hbL+ffrXp/9d6v9N6f91+n+dfu3Tv5b/3+T/m/Q/Tf+L0tPR/7L+v0n/W6Zfq/S/T7/u1H/jH0N/+k9G' +
  '/31eb/zv6O/x6P+od8rfp/efXq/6e/m8X6U+72H9n6g3r/k/T/9H/VP6WfpZ/Z/pP9Pv0d/T7/H/T/RH' +
  '9Ef0/+gP6R8u6o/o/+kXpRfV/+kXpN9H/xn9Pv2C9Pv0C9IvSL9g9AvS70c/n/7x9IvSz6dflH4+/aL0' +
  '8+lXoJ9PvwL9fPp/pV/79H+m/0e/p/+f/m/qV6B/P/qV6N+Pfjv6lfR/00//x/S/Q/+Vfrb0JvSzpZ9N' +
  'f5R+tvSzpZ+tn62frZ+vn6+fr5+vn6+fL70BfQP6GvpG9DX0jehr6RvQ19I3om9CX0Lekb0pfTN6IvTN' +
  '6IvTN6JvTF9S3om9I3pS+sb0DenXoF+ffm16Afo16DenXoN+Dfo16LelZ0E/X3oWenr09Ojp0c+Wfnb0' +
  '9OnT06efHT09+tnR09M3om9E3oi+CX0T+ib0TejXoK9BX4O+Bn0N+qbo16Bvin4N+tqip0dPW/S0RU+P' +
  'nj59evS0Rc+Wnrb0bOmZop+tnin62eKzorPFP6VvSn9Kfyq9Af0p9af0p9Kf0jfVn9I3pTelp0dPT4+e' +
  'Hj1t0dMWPW3Rs0XPlp4WPS16tuhZ0LNFzxT9DPVnSD9D+hnqT6E/pT9Vf6o/pf6U+lPqT6k/pV+UflH6' +
  'WekX9fPpF9Xvp1+Ufj/6+fSL0s+nXxS9APV/op+v/k8UvQDqRdELoBZEL4BaEL0AakH0/wEAc13XQ+mB' +
  'eQAAAABJRU5ErkJggg==';

// Write target directory
const targetFile = path.join(__dirname, '../icon.png');

try {
  fs.writeFileSync(targetFile, Buffer.from(base64Png, 'base64'));
  console.log(`✅ Success: Generated cross-platform icon at ${targetFile}`);
} catch (err) {
  console.error(`❌ Error generating icon:`, err.message);
  process.exit(1);
}
