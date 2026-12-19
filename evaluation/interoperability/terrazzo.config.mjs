import {defineConfig} from '@terrazzo/cli';
import css from '@terrazzo/plugin-css';
export default defineConfig({tokens:'./dist/tokens.json',outDir:'./dist/css/',plugins:[css({filename:'tokens.css',variableName:token=>'--'+token.id})]});
