import { defineConfig } from 'vite'

// Reuse the archived JSON and art directly, without serving the Unity project.
export default defineConfig({
  server: { fs: { allow: ['.', '../assets/blocks', '../data/blocks/tst-canton-demo'] } },
  build: {
    chunkSizeWarningLimit: 650,
    rolldownOptions: { output: { codeSplitting: { groups: [
      { name: 'a21-data', test: /(airport-bus|flyover-city|lantau-shore)\.json$/ },
      { name: 'district-data', test: /[\\/]data[\\/]blocks[\\/].*\.json$/ },
      { name: 'three', test: /node_modules[\\/]three[\\/]/ },
      { name: 'airport-bus', test: /(flyover|lantauLink|hzmb|cheungTsing)\w*\.ts$/ },
      { name: 'lantau', test: /[\\/]src[\\/](airport|resort|cityTerminals|railLandscape)\w*\.ts$/ },
      { name: 'wan-chai', test: /[\\/]src[\\/](wan|court|southorn)\w*\.ts$/ },
    ] } } },
  },
})
