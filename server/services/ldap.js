const ldap = require('ldapjs');

class LDAPService {
  constructor() {
    this.client = null;
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.client = ldap.createClient({
        url: process.env.LDAP_URL,
        reconnect: true
      });

      this.client.on('error', (err) => {
        console.error('LDAP Connection Error:', err);
        reject(err);
      });

      this.client.on('connect', () => {
        console.log('✅ LDAP Connected');
        resolve();
      });
    });
  }

  bind() {
    return new Promise((resolve, reject) => {
      this.client.bind(process.env.LDAP_BIND_DN, process.env.LDAP_BIND_PASSWORD, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  search(baseDN, filter, attributes = []) {
    return new Promise((resolve, reject) => {
      const opts = {
        filter,
        attributes,
        scope: 'sub'
      };

      const results = [];

      this.client.search(baseDN || process.env.LDAP_BASE_DN, opts, (err, res) => {
        if (err) return reject(err);

        res.on('searchEntry', (entry) => {
          results.push(entry.object);
        });

        res.on('error', (err) => {
          reject(err);
        });

        res.on('end', () => {
          resolve(results);
        });
      });
    });
  }

  authenticate(username, password) {
    return new Promise((resolve, reject) => {
      const filter = `(uid=${username})`;
      
      this.search(process.env.LDAP_BASE_DN, filter, ['dn'])
        .then(results => {
          if (results.length === 0) {
            return reject(new Error('User not found'));
          }

          const userDN = results[0].dn;
          const userClient = ldap.createClient({
            url: process.env.LDAP_URL
          });

          userClient.bind(userDN, password, (err) => {
            if (err) reject(err);
            else resolve(results[0]);
          });
        })
        .catch(reject);
    });
  }

  createUser(userData) {
    return new Promise((resolve, reject) => {
      const dn = `uid=${userData.uid},${process.env.LDAP_BASE_DN}`;
      this.client.add(dn, userData, (err) => {
        if (err) reject(err);
        else resolve({ dn, ...userData });
      });
    });
  }

  modifyUser(dn, changes) {
    return new Promise((resolve, reject) => {
      const modification = [];
      for (const [key, value] of Object.entries(changes)) {
        modification.push(new ldap.Change({
          operation: 'replace',
          modification: { [key]: value }
        }));
      }

      this.client.modify(dn, modification, (err) => {
        if (err) reject(err);
        else resolve({ dn, ...changes });
      });
    });
  }

  deleteUser(dn) {
    return new Promise((resolve, reject) => {
      this.client.del(dn, (err) => {
        if (err) reject(err);
        else resolve({ message: 'User deleted', dn });
      });
    });
  }

  getOUStructure(baseDN) {
    return new Promise((resolve, reject) => {
      const filter = '(objectClass=organizationalUnit)';
      this.search(baseDN || process.env.LDAP_BASE_DN, filter, ['ou', 'dn'])
        .then(results => {
          const ous = results.map(ou => ({
            name: ou.ou[0] || ou.ou,
            dn: ou.dn
          }));
          resolve(ous);
        })
        .catch(reject);
    });
  }

  disconnect() {
    if (this.client) {
      this.client.unbind((err) => {
        if (err) console.error('LDAP Unbind Error:', err);
        else console.log('✅ LDAP Disconnected');
      });
    }
  }
}

module.exports = new LDAPService();
