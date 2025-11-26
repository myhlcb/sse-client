// fake-build.js
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

(async () => {
  console.log('Step 1/4: Fetching dependencies...');
  await sleep(1000);

  console.log('Step 2/4: Running tests...');
  await sleep(1500);

  console.log('Step 3/4: Building artifacts...');
  await sleep(2000);

  console.log('Step 4/4: Publishing...');
  await sleep(1000);

  console.log('✅ Build finished successfully.');
})();
