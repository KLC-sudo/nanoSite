#!/usr/bin/env bash
set -euo pipefail

sudo -u postgres psql -d nanoshield -c "UPDATE \"SiteSettings\" SET logo=NULL, favicon=NULL;"
sudo -u postgres psql -d nanoshield -c "UPDATE \"Hero\" SET \"backgroundImage\"=NULL, \"heroImage\"=NULL, \"comparisonBefore\"=NULL, \"comparisonAfter\"=NULL;"
sudo -u postgres psql -d nanoshield -c "UPDATE \"ServiceItem\" SET \"imageUrl\"=NULL;"
echo "Done"