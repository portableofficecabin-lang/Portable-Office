set +H
install -o root -g root -m 750 /usr/local/sbin/deploy-portable-office.candidate /usr/local/bin/deploy-portable-office
echo "b98d926ad4d393ec457477f31445e0b4d5a3339d9725b3c71aeda2ec6e1fd7ce  /usr/local/bin/deploy-portable-office" | sha256sum --check --strict || echo "STOP: the installed script is not the reviewed one"
ls -la /root/deploy-portable-office.legacy
/usr/local/bin/deploy-portable-office status
