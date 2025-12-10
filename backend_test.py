#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime, timedelta
from typing import Dict, Any, Optional

class RepoFlowAPITester:
    def __init__(self, base_url="https://reposec-lending.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.user_role = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        
        # Test data storage
        self.test_users = {}
        self.test_collateral = {}
        self.test_transactions = {}

    def log_test(self, name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}: PASSED")
        else:
            print(f"❌ {name}: FAILED - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "response_data": response_data
        })

    def make_request(self, method: str, endpoint: str, data: Dict = None, expected_status: int = 200) -> tuple:
        """Make HTTP request with error handling"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers, timeout=30)
            else:
                return False, f"Unsupported method: {method}", {}

            success = response.status_code == expected_status
            response_data = {}
            
            try:
                response_data = response.json()
            except:
                response_data = {"raw_response": response.text}

            if not success:
                return False, f"Expected {expected_status}, got {response.status_code}: {response_data}", response_data
            
            return True, "Success", response_data

        except requests.exceptions.RequestException as e:
            return False, f"Request failed: {str(e)}", {}

    def test_health_check(self):
        """Test API health check"""
        success, message, data = self.make_request('GET', '')
        self.log_test("Health Check", success, message, data)
        return success

    def test_user_registration(self):
        """Test user registration for different roles"""
        test_users = [
            {
                "email": f"lender_{datetime.now().strftime('%H%M%S')}@test.com",
                "password": "TestPass123!",
                "full_name": "Test Lender",
                "role": "lender",
                "organization": "Test Lending Corp"
            },
            {
                "email": f"borrower_{datetime.now().strftime('%H%M%S')}@test.com", 
                "password": "TestPass123!",
                "full_name": "Test Borrower",
                "role": "borrower",
                "organization": "Test Borrowing Inc"
            },
            {
                "email": f"admin_{datetime.now().strftime('%H%M%S')}@test.com",
                "password": "TestPass123!",
                "full_name": "Test Admin",
                "role": "admin",
                "organization": "RepoFlow Admin"
            }
        ]

        for user_data in test_users:
            success, message, data = self.make_request('POST', 'auth/register', user_data, 200)
            self.log_test(f"Register {user_data['role']}", success, message, data)
            
            if success:
                self.test_users[user_data['role']] = {
                    'credentials': user_data,
                    'user_data': data.get('user', {}),
                    'token': data.get('access_token', '')
                }
                
                # Set first successful registration as current user
                if not self.token:
                    self.token = data.get('access_token', '')
                    self.user_id = data.get('user', {}).get('id', '')
                    self.user_role = user_data['role']

        return len([u for u in self.test_users.values() if u]) > 0

    def test_user_login(self):
        """Test user login"""
        if not self.test_users:
            self.log_test("Login Test", False, "No registered users to test login")
            return False

        # Test login with lender credentials
        lender = self.test_users.get('lender', {})
        if lender:
            creds = lender['credentials']
            login_data = {
                "email": creds['email'],
                "password": creds['password']
            }
            
            success, message, data = self.make_request('POST', 'auth/login', login_data, 200)
            self.log_test("User Login", success, message, data)
            
            if success:
                # Update token to lender's token for subsequent tests
                self.token = data.get('access_token', '')
                self.user_id = data.get('user', {}).get('id', '')
                self.user_role = 'lender'
                return True
        
        return False

    def test_get_current_user(self):
        """Test get current user endpoint"""
        success, message, data = self.make_request('GET', 'auth/me', expected_status=200)
        self.log_test("Get Current User", success, message, data)
        return success

    def test_create_collateral(self):
        """Test collateral creation"""
        collateral_data = [
            {
                "security_type": "equity",
                "security_name": "Apple Inc. (AAPL)",
                "quantity": 100.0,
                "current_value": 15000.0,
                "isin": "US0378331005"
            },
            {
                "security_type": "bond",
                "security_name": "US Treasury 10Y",
                "quantity": 50.0,
                "current_value": 50000.0,
                "isin": "US912828XG55"
            }
        ]

        for i, collateral in enumerate(collateral_data):
            success, message, data = self.make_request('POST', 'collateral', collateral, 200)
            self.log_test(f"Create Collateral {i+1}", success, message, data)
            
            if success:
                self.test_collateral[f"collateral_{i+1}"] = data

        return len(self.test_collateral) > 0

    def test_get_collateral(self):
        """Test get collateral list"""
        success, message, data = self.make_request('GET', 'collateral', expected_status=200)
        self.log_test("Get Collateral List", success, message, data)
        return success and isinstance(data, list)

    def test_get_collateral_by_id(self):
        """Test get specific collateral by ID"""
        if not self.test_collateral:
            self.log_test("Get Collateral by ID", False, "No collateral created to test")
            return False

        collateral_id = list(self.test_collateral.values())[0].get('id')
        if collateral_id:
            success, message, data = self.make_request('GET', f'collateral/{collateral_id}', expected_status=200)
            self.log_test("Get Collateral by ID", success, message, data)
            return success
        
        return False

    def test_create_transaction(self):
        """Test transaction creation"""
        if not self.test_collateral or len(self.test_users) < 2:
            self.log_test("Create Transaction", False, "Need collateral and multiple users")
            return False

        # Get counterparty (borrower if current user is lender)
        counterparty_role = 'borrower' if self.user_role == 'lender' else 'lender'
        counterparty = self.test_users.get(counterparty_role, {})
        
        if not counterparty:
            self.log_test("Create Transaction", False, f"No {counterparty_role} user available")
            return False

        collateral_id = list(self.test_collateral.values())[0].get('id')
        start_date = datetime.now().isoformat()
        end_date = (datetime.now() + timedelta(days=30)).isoformat()

        transaction_data = {
            "transaction_type": "repo",
            "counterparty_id": counterparty['user_data']['id'],
            "principal_amount": 10000.0,
            "collateral_id": collateral_id,
            "interest_rate": 2.5,
            "fee_rate": 0.1,
            "start_date": start_date,
            "end_date": end_date,
            "terms": "Standard repo agreement terms"
        }

        success, message, data = self.make_request('POST', 'transactions', transaction_data, 200)
        self.log_test("Create Repo Transaction", success, message, data)
        
        if success:
            self.test_transactions['repo'] = data

        # Test securities loan transaction
        transaction_data['transaction_type'] = 'securities_loan'
        success, message, data = self.make_request('POST', 'transactions', transaction_data, 200)
        self.log_test("Create Securities Loan", success, message, data)
        
        if success:
            self.test_transactions['securities_loan'] = data

        return len(self.test_transactions) > 0

    def test_get_transactions(self):
        """Test get transactions list"""
        success, message, data = self.make_request('GET', 'transactions', expected_status=200)
        self.log_test("Get Transactions List", success, message, data)
        return success and isinstance(data, list)

    def test_get_transaction_by_id(self):
        """Test get specific transaction by ID"""
        if not self.test_transactions:
            self.log_test("Get Transaction by ID", False, "No transactions created to test")
            return False

        transaction_id = list(self.test_transactions.values())[0].get('id')
        if transaction_id:
            success, message, data = self.make_request('GET', f'transactions/{transaction_id}', expected_status=200)
            self.log_test("Get Transaction by ID", success, message, data)
            return success
        
        return False

    def test_update_transaction_status(self):
        """Test transaction status update"""
        if not self.test_transactions:
            self.log_test("Update Transaction Status", False, "No transactions to update")
            return False

        transaction_id = list(self.test_transactions.values())[0].get('id')
        if transaction_id:
            # Test completing transaction
            success, message, data = self.make_request('PATCH', f'transactions/{transaction_id}/status?status=completed', expected_status=200)
            self.log_test("Complete Transaction", success, message, data)
            return success
        
        return False

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        success, message, data = self.make_request('GET', 'dashboard/stats', expected_status=200)
        self.log_test("Dashboard Stats", success, message, data)
        
        if success:
            required_fields = ['total_transactions', 'active_transactions', 'completed_transactions', 
                             'total_volume', 'total_fees_earned', 'total_interest_earned']
            missing_fields = [field for field in required_fields if field not in data]
            if missing_fields:
                self.log_test("Dashboard Stats Fields", False, f"Missing fields: {missing_fields}")
                return False
        
        return success

    def test_admin_users_endpoint(self):
        """Test admin-only users endpoint"""
        # Switch to admin user if available
        admin_user = self.test_users.get('admin', {})
        if admin_user:
            original_token = self.token
            self.token = admin_user['token']
            
            success, message, data = self.make_request('GET', 'users', expected_status=200)
            self.log_test("Admin Get Users", success, message, data)
            
            # Restore original token
            self.token = original_token
            return success
        else:
            self.log_test("Admin Get Users", False, "No admin user available")
            return False

    def test_role_based_access(self):
        """Test role-based access control"""
        # Test non-admin trying to access users endpoint
        success, message, data = self.make_request('GET', 'users', expected_status=403)
        access_denied = not success or data.get('detail') == 'Admin access required'
        self.log_test("Role-based Access Control", access_denied, "Non-admin should be denied access to users endpoint")
        return access_denied

    def run_all_tests(self):
        """Run comprehensive API test suite"""
        print("🚀 Starting RepoFlow API Test Suite")
        print("=" * 50)
        
        # Core functionality tests
        tests = [
            self.test_health_check,
            self.test_user_registration,
            self.test_user_login,
            self.test_get_current_user,
            self.test_create_collateral,
            self.test_get_collateral,
            self.test_get_collateral_by_id,
            self.test_create_transaction,
            self.test_get_transactions,
            self.test_get_transaction_by_id,
            self.test_update_transaction_status,
            self.test_dashboard_stats,
            self.test_admin_users_endpoint,
            self.test_role_based_access
        ]

        for test in tests:
            try:
                test()
            except Exception as e:
                self.log_test(test.__name__, False, f"Exception: {str(e)}")
            print()

        # Print summary
        print("=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        if success_rate < 70:
            print("⚠️  WARNING: Low success rate indicates significant issues")
        elif success_rate < 90:
            print("⚠️  Some issues detected, review failed tests")
        else:
            print("✅ Excellent! Most tests passing")

        return self.tests_passed, self.tests_run, self.test_results

def main():
    tester = RepoFlowAPITester()
    passed, total, results = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            'summary': {
                'passed': passed,
                'total': total,
                'success_rate': (passed / total * 100) if total > 0 else 0
            },
            'results': results,
            'timestamp': datetime.now().isoformat()
        }, f, indent=2)
    
    return 0 if passed == total else 1

if __name__ == "__main__":
    sys.exit(main())