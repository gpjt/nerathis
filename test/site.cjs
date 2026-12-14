// What the shared test tools need to know about this site. The tools are wwwad-core's (test/tools: prod, fail, and the
// browser helper that this site's own tests use). Nerathis swims, so it uses none of wwwad-walk's.
module.exports = {
  name: 'nerathis',                                         // the page is served to the tests at https://nerathis.test/
  flag: '__NERATHIS_TEST__',                                // the global the page reads its test settings from
};
