var { pool } = require('@/lib/database.js');
var { emitSocketToUser, emitSocketToRoom } = require('@/lib/socket.js');
var { totp } = require('@/lib/totp.js');
var chatService = (({ commands, ranks }) => ({ commands, ranks }))(require('@/lib/chat.js'));

var userService = (({ updateBalance, getBalance, editBalance }) => ({ updateBalance, getBalance, editBalance }))(require('@/services/userService.js'));
var itemsService = (({ items }) => ({ items }))(require('@/services/itemsService.js'));

var inventoryService = (({ verifyWebapiToken }) => ({ verifyWebapiToken }))(require('@/services/trading/inventoryService.js'));

var mailerService = require('@/services/mailerService.js');

var { roundedToFixed, getFormatAmount, getFormatAmountString, verifyFormatAmount } = require('@/utils/formatAmount.js');
var { makeDate, getTimeString, time } = require('@/utils/formatDate.js');
var { verifyRecaptcha, calculateLevel, getColorByQuality, generateHexCode, generateSecurityCode } = require('@/utils/utils.js');

var config = require('@/config/config.js');

/* ----- CLIENT USAGE ----- */
function saveEmail(user, socket, email, recaptcha, device, cooldown){
	cooldown(true, true);

	verifyRecaptcha(recaptcha, function(verified){
		if(!verified){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid recaptcha!'
			});

			return cooldown(false, true);
		}

		var reg1 = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*\.\w+$/;

		if(!reg1.test(email)){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid email!'
			});

			return cooldown(false, true);
		}

        pool.query('SELECT * FROM `users_security_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `device` = ' + pool.escape(device) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err1, row1) {
            if(err1) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while saving email (1)'
                });

                return cooldown(false, true);
            }

            if(row1.length <= 0){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'Your identity verification session expired. Please refresh the page!'
                });

                return cooldown(false, true);
            }

            pool.query('SELECT * FROM `users` WHERE `email` = ' + pool.escape(email) + ' AND `userid` != ' + pool.escape(user.userid), function(err2, row2) {
                if(err2) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while saving email (2)'
                    });

                    return cooldown(false, true);
                }

                if(row2.length > 0){
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'Invalid email! Email already taken!'
                    });

                    return cooldown(false, true);
                }

                pool.query('UPDATE `users_email_change_requests` SET `removed` = 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `used` = 0 AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err3) {
                    if(err3) {
                        emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while saving email (3)'
                        });

                        return cooldown(false, true);
                    }

                    var token = generateHexCode(32);

                    pool.query('INSERT INTO `users_email_change_requests` SET `userid` = ' + pool.escape(user.userid) + ', `email` = ' + pool.escape(email) + ', `token` = ' + pool.escape(token) + ', `expire` = ' + pool.escape(time() + config.app.auth.expire.token.email_validation) + ', `time` = ' + pool.escape(time()), function(err4, row4) {
                        if(err4) {
                            emitSocketToUser(socket, 'message', 'error', {
                                message: 'An error occurred while saving email (4)'
                            });

                            return cooldown(false, true);
                        }

                        if(row4.affectedRows <= 0) {
                            emitSocketToUser(socket, 'message', 'error', {
                                message: 'An error occurred while saving email (5)'
                            });

                            return cooldown(false, true);
                        }

                        var subject = 'Change Email';
                        var message = 'Change Email Confirmation (expire in ' + Math.floor(config.app.auth.expire.token.email_validation / 60) + ' minutes): ' + config.app.url + '/auth/change-email?returnUrl=/account/settings&token=' + token;

                        mailerService.sendMail(email, subject, message, function(err5) {
                            if(err5) {
                                emitSocketToUser(socket, 'message', 'error', {
                                    message: err5.message
                                });

                                return cooldown(false, true);
                            }

                            pool.query('INSERT INTO `email_history` SET `email` = ' + pool.escape(email) + ', `subject` = ' + pool.escape(subject) + ', `message` = ' + pool.escape(message) + ', `time` = ' + pool.escape(time()), function(err6, row6) {
                                if(err6) {
                                    emitSocketToUser(socket, 'message', 'error', {
                                        message: 'An error occurred while saving email (6)'
                                    });

                                    return cooldown(false, true);
                                }

                                if(row6.affectedRows <= 0) {
                                    emitSocketToUser(socket, 'message', 'error', {
                                        message: 'An error occurred while saving email (7)'
                                    });

                                    return cooldown(false, true);
                                }

                                emitSocketToUser(socket, 'message', 'success', {
                                    message: 'An email with a confirmation link has successfully sent!'
                                });

                                cooldown(false, false);
                            });
                        });
                    });
                });
            });
        });
	});
}

/* ----- CLIENT USAGE ----- */
function saveTradelink(user, socket, tradelink, recaptcha, cooldown){
	cooldown(true, true);

	verifyRecaptcha(recaptcha, function(verified){
		if(!verified){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid recaptcha!'
			});

			return cooldown(false, true);
		}

		var reg1 = /^(http|https):\/\/steamcommunity.com\/tradeoffer\/new\/\?partner=(\d+)&token=([a-zA-Z0-9_-]+)$/;

		if(!reg1.test(tradelink)){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid tradelink!'
			});

			return cooldown(false, true);
		}

		pool.query('INSERT INTO `users_changes` SET `userid` = ' + pool.escape(user.userid) + ', `change` = ' + pool.escape('tradelink') + ', `value` = ' + pool.escape(tradelink) + ', `time` = ' + pool.escape(time()), function(err1) {
			if(err1) {
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while saving tradelink (1)'
                });

				return cooldown(false, true);
			}

			pool.query('UPDATE `users` SET `tradelink` = ' + pool.escape(tradelink) + ' WHERE `userid` = ' + pool.escape(user.userid), function(err2) {
				if(err2) {
					emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while saving tradelink (2)'
                    });

					return cooldown(false, true);
				}

				emitSocketToUser(socket, 'message', 'success', {
					message: 'Tradelink saved!'
				});

				emitSocketToUser(socket, 'offers', 'update');

				cooldown(false, false);
			});
		});
	});
}

/* ----- CLIENT USAGE ----- */
function saveWebapiToken(user, socket, webapi_token, recaptcha, cooldown){
	cooldown(true, true);

	verifyRecaptcha(recaptcha, function(verified){
		if(!verified){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid recaptcha!'
			});

			return cooldown(false, true);
		}

		emitSocketToUser(socket, 'message', 'info', {
			message: 'Processing your Steam WebAPI Token verify!'
		});

		var reg1 = /^([a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+)$/i;

		if(!reg1.test(webapi_token)){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid Steam WebAPI Token!'
			});

			return cooldown(false, true);
		}

		if(user.binds.steam === undefined){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Please bind your Steam Account.'
			});

			return cooldown(false, true);
		}

		if(!user.tradelink){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Firstly, you must set your valid Steam Trade Link from settings.'
			});

			return cooldown(false, true);
		}

		inventoryService.verifyWebapiToken(user, webapi_token, function(err1){
			if(err1) {
				emitSocketToUser(socket, 'message', 'error', {
					message: err1.message
				});

				return cooldown(false, true);
			}

			pool.query('INSERT INTO `users_changes` SET `userid` = ' + pool.escape(user.userid) + ', `change` = ' + pool.escape('webapi_token') + ', `value` = ' + pool.escape(webapi_token) + ', `time` = ' + pool.escape(time()), function(err2) {
				if(err2) {
					emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while saving webapi token (1)'
                    });

					return cooldown(false, true);
				}

				pool.query('UPDATE `users` SET `webapi_token` = ' + pool.escape(webapi_token) + ' WHERE `userid` = ' + pool.escape(user.userid), function(err3) {
					if(err3) {
						emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while saving webapi token (2)'
                        });

						return cooldown(false, true);
					}

					emitSocketToUser(socket, 'message', 'success', {
						message: 'Steam WebAPI Token saved!'
					});

					emitSocketToUser(socket, 'offers', 'update');

					cooldown(false, false);
				});
			});
		});
	});
}

/* ----- CLIENT USAGE ----- */
function sendTip(user, socket, userid, amount, recaptcha, cooldown){
	cooldown(true, true);

	if(user.exclusion > time()) {
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Your exclusion expires ' + makeDate(new Date(user.exclusion * 1000)) + '.'
		});

		return cooldown(false, true);
	}

	verifyRecaptcha(recaptcha, function(verified){
		if(!verified){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid recaptcha!'
			});

			return cooldown(false, true);
		}

		if(user.userid == userid){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'You can\'t send coins to yourself!'
			});

			return cooldown(false, true);
		}

		if(calculateLevel(user.xp).level < config.app.tip.level_send){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'You need to have level ' + config.app.tip.level_send + ' to send coins!'
			});

			return cooldown(false, true);
		}

		verifyFormatAmount(amount, function(err1, amount){
			if(err1){
				emitSocketToUser(socket, 'message', 'error', {
					message: err1.message
				});

				return cooldown(false, true);
			}

			if(amount < config.app.intervals.amounts.tip_player.min || amount > config.app.intervals.amounts.tip_player.max) {
				emitSocketToUser(socket, 'message', 'error', {
					message: 'Invalid send amount [' + getFormatAmountString(config.app.intervals.amounts.tip_player.min) + '-' + getFormatAmountString(config.app.intervals.amounts.tip_player.max) + ']!'
				});

				return cooldown(false, true);
			}

			//CHECK BALANCE
			userService.getBalance(user.userid, function(err2, balance){
				if(err2) {
					emitSocketToUser(socket, 'message', 'error', {
                        message: err2.message
                    });

					return cooldown(false, true);
				}

				if(getFormatAmount(balance) < amount) {
					emitSocketToUser(socket, 'message', 'error', {
						message: 'You don\'t have enough money!'
					});

					emitSocketToUser(socket, 'modal', 'insufficient_balance', {
						amount: getFormatAmount(amount - balance)
					});

					return cooldown(false, true);
				}

				pool.query('SELECT `name`, `exclusion`, `xp` FROM `users` WHERE `userid` = ' + pool.escape(userid), function(err3, row3) {
					if(err3){
						emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while sending tip (1)'
                        });

						return cooldown(false, true);
					}

					if(row3.length == 0) {
						emitSocketToUser(socket, 'message', 'error', {
							message: 'Unknown user!'
						});

						return cooldown(false, true);
					}

					if(row3[0].exclusion > time()) {
						emitSocketToUser(socket, 'message', 'error', {
							message: 'The recipient can\'t receive coins. The recipient is excluded.'
						});

						return cooldown(false, true);
					}

					if(calculateLevel(row3[0].xp).level < config.app.tip.level_receive){
						emitSocketToUser(socket, 'message', 'error', {
							message: 'The recipient can\'t receive coins. The recipient need to have level ' + config.app.tip.level_receive + ' to receive coins.'
						});

						return cooldown(false, true);
					}

					pool.query('INSERT INTO `users_transfers` SET `from_userid` = ' + pool.escape(user.userid) + ', `to_userid` = ' + pool.escape(userid) + ', `amount` = ' + amount + ', `time` = ' + pool.escape(time()), function(err4){
						if(err4) {
							emitSocketToUser(socket, 'message', 'error', {
                                message: 'An error occurred while sending tip (2)'
                            });

							return cooldown(false, true);
						}

						//EDIT BALANCE
						userService.editBalance(user.userid, -amount, 'sent_coins', function(err5, newbalance1){
							if(err5) {
								emitSocketToUser(socket, 'message', 'error', {
                                    message: 'An error occurred while sending tip (3)'
                                });

								return cooldown(false, true);
							}

							emitSocketToUser(socket, 'message', 'info', {
								message: 'You sent ' + getFormatAmountString(amount) + ' coins to ' + row3[0].name + '.'
							});

							userService.updateBalance(user.userid, 'main', newbalance1);

							//EDIT BALANCE
							userService.editBalance(userid, amount, 'received_coins', function(err6, newbalance2){
								if(err6) {
									emitSocketToUser(socket, 'message', 'error', {
                                        message: 'An error occurred while sending tip (4)'
                                    });

									return cooldown(false, true);
								}

								emitSocketToRoom(userid, 'message', 'info', {
									message: 'You received ' + getFormatAmountString(amount) + ' coins from ' + user.name + '!'
								});

								userService.updateBalance(userid, 'main', newbalance2);

								cooldown(false, false);
							});
						});
					});
				});
			});
		});
	});
}

/* ----- CLIENT USAGE ----- */
function mutePlayer(user, socket, userid, time, reason, cooldown){
	cooldown(true, true);

	if(!chatService.commands['mute'].allowed.map(a => chatService.ranks[a]).reduce((acc, cur) => ([ ...acc, ...cur ]), []).includes(user.rank)){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'You don\'t have permission to use that!'
		});

		return cooldown(false, true);
	}

	userService.setRestrictionAccount(user, socket, {
		userid: userid,
		restriction: 'mute',
		time: time,
		reason: reason
	}, true, function(err1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
				message: err1.message
			});

			return cooldown(false, true);
		}

		emitSocketToUser(socket, 'message', 'success', {
			message: 'The user was successfully restricted!'
		});

		cooldown(false, false);
	});
}

/* ----- CLIENT USAGE ----- */
function applyDepositBonus(user, socket, code, recaptcha, cooldown){
	cooldown(true, true);

	verifyRecaptcha(recaptcha, function(verified){
		if(!verified){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid recaptcha!'
			});

			return cooldown(false, true);
		}

		code = code.trim().toLowerCase();

		pool.query('SELECT * FROM `deposit_codes` WHERE `code` = ' + pool.escape(code) + ' AND `removed` = 0', function(err1, row1){
			if(err1){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while applying deposit bonus (1)'
                });

                return cooldown(false, true);
			}

			if(row1.length <= 0){
				emitSocketToUser(socket, 'message', 'error', {
					message: 'Unknown deposit bonus code!'
				});

				return cooldown(false, true);
			}

			pool.query('UPDATE `deposit_uses` SET `removed` = 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0', function(err2, row2){
				if(err2){
					emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while applying deposit bonus (2)'
                    });

					return cooldown(false, true);
				}

				pool.query('INSERT INTO `deposit_uses` SET `userid` = ' + pool.escape(user.userid) + ', `bonusid` = ' + pool.escape(row1[0].id) + ', `time` = ' + pool.escape(time()), function(err3, row3){
					if(err3){
						emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while applying deposit bonus (3)'
                        });

						return cooldown(false, true);
					}

					emitSocketToUser(socket, 'message', 'success', {
						message: 'Deposit bonus code applied successfully!'
					});

					cooldown(false, false);
				});
			});
		});
	});
}

/* ----- CLIENT USAGE ----- */
function saveProfileSettings(user, socket, data, cooldown){
	cooldown(true, true);

	var allowed_settings = [ 'anonymous', 'private', 'security' ];

	if(!allowed_settings.includes(data.setting)) {
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid setting!'
		});

		return cooldown(false, true);
	}

	pool.query('INSERT INTO `users_changes` SET `userid` = ' + pool.escape(user.userid) + ', `change` = ' + pool.escape(data.setting) + ', `value` = ' + pool.escape(data.value) + ', `time` = ' + pool.escape(time()), function(err1) {
		if(err1) {
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while saving profile settings (1)'
            });

			return cooldown(false, true);
		}

		pool.query('UPDATE `users` SET `' + data.setting + '` = ' + pool.escape(data.value) + ' WHERE `userid` = ' + pool.escape(user.userid), function(err2){
			if(err2) {
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while saving profile settings (2)'
                });

				return cooldown(false, true);
			}

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function setExclusionAccount(user, socket, exclusion, recaptcha, cooldown) {
	cooldown(true, true);

	verifyRecaptcha(recaptcha, function(verified){
		if(!verified){
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid recaptcha!'
			});

			return cooldown(false, true);
		}

		var allowed_exclusions = ['24hours', '7days', '30days'];

		if(!allowed_exclusions.includes(exclusion)) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid exclusion!'
			});

			return cooldown(false, true);
		}

		if(user.exclusion > time()) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'You have already a exclusion. Please wait to end the currently exclusion!'
			});

			return cooldown(false, true);
		}

		var time_exclusion = getTimeString(exclusion);

		pool.query('INSERT INTO `users_changes` SET `userid` = ' + pool.escape(user.userid) + ', `change` = ' + pool.escape("exclusion") + ', `value` = ' + pool.escape(time_exclusion) + ', `time` = ' + pool.escape(time()), function(err1) {
			if(err1) {
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while setting exclusion account (1)'
                });

				return cooldown(false, true);
			}

			pool.query('UPDATE `users` SET `exclusion` = ' + pool.escape(time_exclusion) + ' WHERE `userid` = ' + pool.escape(user.userid), function(err2){
				if(err2) {
					emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while setting exclusion account (2)'
                    });

					return cooldown(false, true);
				}

				emitSocketToUser(socket, 'message', 'success', {
					message: 'Exclusion successfully setted. The exclusion will expire ' + makeDate(new Date(time_exclusion * 1000)) + '.'
				});

				cooldown(false, false);
			});
		});
	});
}

/* ----- CLIENT USAGE ----- */
function removeSessionAccount(user, socket, session, device, cooldown) {
	cooldown(true, true);

    pool.query('SELECT * FROM `users_security_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `device` = ' + pool.escape(device) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err1, row1) {
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while removing session account (1)'
            });

            return cooldown(false, true);
        }

        if(row1.length <= 0){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'Your identity verification session expired. Please refresh the page!'
            });

            return cooldown(false, true);
        }

        pool.query('SELECT `device` FROM `users_sessions` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `id` = ' + pool.escape(session) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err2, row2) {
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while removing session account (2)'
                });

                return cooldown(false, true);
            }

            if(row2.length <= 0){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'Invalid session or session expired!'
                });

                return cooldown(false, true);
            }

            pool.query('UPDATE `users_sessions` SET `removed` = 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `id` = ' + pool.escape(session) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err3){
                if(err3) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while removing session account (3)'
                    });

                    return cooldown(false, true);
                }

                emitSocketToUser(socket, 'message', 'success', {
                    message: 'Session successfully removed. The device connected with that session is disconnected!'
                });

                emitSocketToUser(socket, 'account', 'remove_session', {
                    session: session
                });

                emitSocketToRoom(row2[0].device, 'site', 'reload');

                cooldown(false, false);
            });
        });
    });
}

/* ----- CLIENT USAGE ----- */
function removeAllSessionsAccount(user, socket, device, cooldown) {
	cooldown(true, true);

    pool.query('SELECT * FROM `users_security_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `device` = ' + pool.escape(device) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err1, row1) {
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while removing all sessions account (1)'
            });

            return cooldown(false, true);
        }

        if(row1.length <= 0){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'Your identity verification session expired. Please refresh the page!'
            });

            return cooldown(false, true);
        }

        pool.query('UPDATE `users_sessions` SET `removed` = 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err2){
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while removing all sessions account (2)'
                });

                return cooldown(false, true);
            }

            emitSocketToUser(socket, 'message', 'success', {
                message: 'Sessions successfully removed. All device are disconnected!'
            });

            emitSocketToRoom(user.userid, 'site', 'reload');

            cooldown(false, false);
        });
    });
}

/* ----- CLIENT USAGE ----- */
function enableEmailVerification(user, socket, device, cooldown){
    cooldown(true, true);

    if(!user.email){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'Firstly, you must set your valid Email address from settings.'
        });

        return cooldown(false, true);
    }

    pool.query('SELECT * FROM `users_security_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `device` = ' + pool.escape(device) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err1, row1) {
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while enabling email verification (1)'
            });

            return cooldown(false, true);
        }

        if(row1.length <= 0){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'Your identity verification session expired. Please refresh the page!'
            });

            return cooldown(false, true);
        }

        pool.query('SELECT * FROM `email_verification` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0', function(err2, row2) {
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while enabling email verification (2)'
                });

                return cooldown(false, true);
            }

            if(row2.length > 0){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'You have already enabled email verification method'
                });

                return cooldown(false, true);
            }

            pool.query('UPDATE `email_verification_requests` SET `removed` = 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `used` = 0 AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err3) {
                if(err3) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while enabling email verification (3)'
                    });

                    return cooldown(false, true);
                }

                var code = generateSecurityCode(6);

                pool.query('INSERT INTO `email_verification_requests` SET `userid` = ' + pool.escape(user.userid) + ', `code` = ' + pool.escape(code) + ', `expire` = ' + pool.escape(time() + config.app.auth.expire.code.email_verification) + ', `time` = ' + pool.escape(time()), function(err4, row4) {
                    if(err4) {
                        emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while enabling email verification (4)'
                        });

                        return cooldown(false, true);
                    }

                    if(row4.affectedRows <= 0) {
                        emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while enabling email verification (5)'
                        });

                        return cooldown(false, true);
                    }

                    var subject = 'Security Code';
                    var message = 'Security Code (expire in ' + Math.floor(config.app.auth.expire.code.email_verification / 60) + ' minutes): ' + code;

                    mailerService.sendMail(user.email, subject, message, function(err5) {
                        if(err5) {
                            emitSocketToUser(socket, 'message', 'error', {
                                message: err5.message
                            });

                            return cooldown(false, true);
                        }

                        pool.query('INSERT INTO `email_history` SET `email` = ' + pool.escape(user.email) + ', `subject` = ' + pool.escape(subject) + ', `message` = ' + pool.escape(message) + ', `time` = ' + pool.escape(time()), function(err6, row6) {
                            if(err6) {
                                emitSocketToUser(socket, 'message', 'error', {
                                    message: 'An error occurred while enabling email verification (6)'
                                });

                                return cooldown(false, true);
                            }

                            if(row6.affectedRows <= 0) {
                                emitSocketToUser(socket, 'message', 'error', {
                                    message: 'An error occurred while enabling email verification (7)'
                                });

                                return cooldown(false, true);
                            }

                            emitSocketToUser(socket, 'message', 'success', {
                                message: 'An email with a security code has been successfully sent!'
                            });

                            emitSocketToUser(socket, 'account', 'email_verification');

                            cooldown(false, false);
                        });
                    });
                });
            });
        });
    });
}

/* ----- CLIENT USAGE ----- */
function activateEmailVerification(user, socket, code, device, cooldown){
    cooldown(true, true);

    if(!(/(^[0-9]{6}$)/.exec(code))){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'The security code is invalid or has expired. Please try again!'
        });

        return cooldown(false, true);
    }

    pool.query('SELECT * FROM `users_security_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `device` = ' + pool.escape(device) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err1, row1) {
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while activating email verification (1)'
            });

            return cooldown(false, true);
        }

        if(row1.length <= 0){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'Your identity verification session expired. Please refresh the page!'
            });

            return cooldown(false, true);
        }

        pool.query('SELECT * FROM `email_verification` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0', function(err2, row2) {
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while activating email verification (2)'
                });

                return cooldown(false, true);
            }

            if(row2.length > 0){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'You have already enabled email verification method'
                });

                return cooldown(false, true);
            }

            pool.query('SELECT * FROM `email_verification_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `code` = ' + pool.escape(code) + ' AND `used` = 0 AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err3, row3) {
                if(err3) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while activating email verification (3)'
                    });

                    return cooldown(false, true);
                }

                if(row3.length <= 0){
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'The security code is invalid or has expired. Please try again!'
                    });

                    return cooldown(false, true);
                }

                pool.query('UPDATE `email_verification_requests` SET `used` = 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `code` = ' + pool.escape(code) + ' AND `used` = 0 AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err4, row4) {
                    if(err4){
                        emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while activating email verification (4)'
                        });

                        return cooldown(false, true);
                    }

                    if(row4.affectedRows <= 0) {
                        emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while activating email verification (5)'
                        });

                        return cooldown(false, true);
                    }

                    pool.query('INSERT INTO `email_verification` SET `userid` = ' + pool.escape(user.userid) + ', `time` = ' + pool.escape(time()), function(err5, row5) {
                        if(err5) {
                            emitSocketToUser(socket, 'message', 'error', {
                                message: 'An error occurred while activating email verification (6)'
                            });

                            return cooldown(false, true);
                        }

                        if(row5.affectedRows <= 0) {
                            emitSocketToUser(socket, 'message', 'error', {
                                message: 'An error occurred while activating email verification (7)'
                            });

                            return cooldown(false, true);
                        }

                        pool.query('SELECT * FROM `twofactor_authentication` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0', function(err6, row6) {
                            if(err6){
                                emitSocketToUser(socket, 'message', 'error', {
                                    message: 'An error occurred while activating email verification (8)'
                                });

                                return cooldown(false, true);
                            }

                            if(row6.length > 0) {
                                emitSocketToUser(socket, 'account', 'enable_twofa_method', {
                                    method: 'email_verification'
                                });

                                return cooldown(false, false);
                            }

                            pool.query('INSERT INTO `twofactor_authentication` SET `userid` = ' + pool.escape(user.userid) + ', `method` = ' + pool.escape("email_verification") + ', `time` = ' + pool.escape(time()), function(err7, row7) {
                                if(err7){
                                    emitSocketToUser(socket, 'message', 'error', {
                                        message: 'An error occurred while activating email verification (9)'
                                    });

                                    return cooldown(false, true);
                                }

                                if(row7.affectedRows <= 0) {
                                    emitSocketToUser(socket, 'message', 'error', {
                                        message: 'An error occurred while activating email verification (10)'
                                    });

                                    return cooldown(false, true);
                                }

                                emitSocketToUser(socket, 'account', 'enable_twofa_method', {
                                    method: 'email_verification'
                                });

                                emitSocketToUser(socket, 'account', 'primary_twofa_method', {
                                    method: 'email_verification'
                                });

                                cooldown(false, false);
                            });
                        });
                    });
                });
            });
        });
    });
}

/* ----- CLIENT USAGE ----- */
function disableEmailVerification(user, socket, device, cooldown){
    cooldown(true, true);

    pool.query('SELECT * FROM `users_security_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `device` = ' + pool.escape(device) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err1, row1) {
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while disabling email verification (1)'
            });

            return cooldown(false, true);
        }

        if(row1.length <= 0){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'Your identity verification session expired. Please refresh the page!'
            });

            return cooldown(false, true);
        }

        pool.query('SELECT * FROM `email_verification` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0', function(err2, row2) {
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while disabling email verification (2)'
                });

                return cooldown(false, true);
            }

            if(row2.length <= 0){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'You have already disabled email verification method'
                });

                return cooldown(false, true);
            }

            pool.query('UPDATE `email_verification` SET `removed` = 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0', function(err3, row3) {
                if(err3) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while disabling email verification (3)'
                    });

                    return cooldown(false, true);
                }

                if(row3.affectedRows <= 0) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while disabling email verification (4)'
                    });

                    return cooldown(false, true);
                }

                pool.query('UPDATE `twofactor_authentication` SET `removed` = 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `method` = ' + pool.escape("email_verification") + ' AND `removed` = 0', function(err4) {
                    if(err4){
                        emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while disabling email verification (5)'
                        });

                        return cooldown(false, true);
                    }

                    emitSocketToUser(socket, 'account', 'disable_twofa_method', {
                        method: 'email_verification'
                    });

                    cooldown(false, false);
                });
            });
        });
    });
}

/* ----- CLIENT USAGE ----- */
function enableAuthenticatorApp(user, socket, device, cooldown){
    cooldown(true, true);

    pool.query('SELECT * FROM `users_security_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `device` = ' + pool.escape(device) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err1, row1) {
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while enabling authenticator app (1)'
            });

            return cooldown(false, true);
        }

        if(row1.length <= 0){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'Your identity verification session expired. Please refresh the page!'
            });

            return cooldown(false, true);
        }

        pool.query('SELECT * FROM `authenticator_app` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0 AND `activated` = 1', function(err2, row2) {
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while enabling authenticator app (2)'
                });

                return cooldown(false, true);
            }

            if(row2.length > 0){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'You have already enabled authentication app method'
                });

                return cooldown(false, true);
            }

            pool.query('UPDATE `authenticator_app` SET `removed` = 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0 AND `activated` = 0', function(err3) {
                if(err3) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while enabling authenticator app (3)'
                    });

                    return cooldown(false, true);
                }

                var secret = totp.generateSecret(32);

                pool.query('INSERT INTO `authenticator_app` SET `userid` = ' + pool.escape(user.userid) + ', `secret` = ' + pool.escape(secret) + ', `time` = ' + pool.escape(time()), function(err4, row4) {
                    if(err4) {
                        emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while enabling authenticator app (4)'
                        });

                        return cooldown(false, true);
                    }

                    if(row4.affectedRows <= 0) {
                        emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while enabling authenticator app (5)'
                        });

                        return cooldown(false, true);
                    }

                    emitSocketToUser(socket, 'account', 'authenticator_app', {
                        url: totp.generateUrl(user.userid, secret, config.app.abbreviation),
                        secret: secret
                    });

                    cooldown(false, false);
                });
            });
        });
    });
}

/* ----- CLIENT USAGE ----- */
function activateAuthenticatorApp(user, socket, token, device, cooldown){
    cooldown(true, true);

    if(!(/(^[0-9]{6}$)/.exec(token))){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'The token is invalid or has expired. Please try again!'
        });

        return cooldown(false, true);
    }

    pool.query('SELECT * FROM `users_security_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `device` = ' + pool.escape(device) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err1, row1) {
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while activating authenticator app (1)'
            });

            return cooldown(false, true);
        }

        if(row1.length <= 0){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'Your identity verification session expired. Please refresh the page!'
            });

            return cooldown(false, true);
        }

        pool.query('SELECT * FROM `authenticator_app` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0 AND `activated` = 1', function(err2, row2) {
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while activating authenticator app (2)'
                });

                return cooldown(false, true);
            }

            if(row2.length > 0){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'You have already enabled authentication app method'
                });

                return cooldown(false, true);
            }

            pool.query('SELECT `id`, `secret` FROM `authenticator_app` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0 AND `activated` = 0', function(err3, row3) {
                if(err3) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while activating authenticator app (3)'
                    });

                    return cooldown(false, true);
                }

                if(row3.length <= 0){
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while activating authenticator app (4)'
                    });

                    return cooldown(false, true);
                }

                var verification = totp.verifyToken(row3[0].secret, token);

                if(!verification) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'The token is invalid or has expired. Please try again!'
                    });

                    return cooldown(false, true);
                }

                pool.query('UPDATE `authenticator_app` SET `activated` = 1 WHERE `id` = ' + pool.escape(row3[0].id) + ' AND `removed` = 0 AND `activated` = 0', function(err4, row4) {
                    if(err4) {
                        emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while activating authenticator app (5)'
                        });

                        return cooldown(false, true);
                    }

                    if(row4.affectedRows <= 0) {
                        emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while activating authenticator app (6)'
                        });

                        return cooldown(false, true);
                    }

                    var codes = Array.from(Array(10), function(){
                        return generateHexCode(10).toUpperCase();
                    }).map(a => ({
                        code: a,
                        used: 0
                    }));

                    registerCodeAuthenticatorApp(row3[0].id, codes, 0, function(err5){
                        if(err5) {
                            emitSocketToUser(socket, 'message', 'error', {
                                message: err5.message
                            });

                            return cooldown(false, true);
                        }

                        pool.query('SELECT * FROM `twofactor_authentication` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0', function(err6, row6) {
                            if(err6){
                                emitSocketToUser(socket, 'message', 'error', {
                                    message: 'An error occurred while activating authenticator app (7)'
                                });

                                return cooldown(false, true);
                            }

                            if(row6.length > 0) {
                                emitSocketToUser(socket, 'account', 'enable_twofa_method', {
                                    method: 'authenticator_app'
                                });

                                emitSocketToUser(socket, 'account', 'authenticator_app_codes', { codes });

                                return cooldown(false, false);
                            }

                            pool.query('INSERT INTO `twofactor_authentication` SET `userid` = ' + pool.escape(user.userid) + ', `method` = ' + pool.escape("authenticator_app") + ', `time` = ' + pool.escape(time()), function(err7, row7) {
                                if(err7){
                                    emitSocketToUser(socket, 'message', 'error', {
                                        message: 'An error occurred while activating authenticator app (8)'
                                    });

                                    return cooldown(false, true);
                                }

                                if(row7.affectedRows <= 0) {
                                    emitSocketToUser(socket, 'message', 'error', {
                                        message: 'An error occurred while activating authenticator app (9)'
                                    });

                                    return cooldown(false, true);
                                }

                                emitSocketToUser(socket, 'account', 'enable_twofa_method', {
                                    method: 'authenticator_app'
                                });

                                emitSocketToUser(socket, 'account', 'authenticator_app_codes', { codes });

                                emitSocketToUser(socket, 'account', 'primary_twofa_method', {
                                    method: 'authenticator_app'
                                });

                                cooldown(false, false);
                            });
                        });
                    });
                });
            });
        });
    });
}

/* ----- CLIENT USAGE ----- */
function disableAuthenticatorApp(user, socket, device, cooldown){
    cooldown(true, true);

    pool.query('SELECT * FROM `users_security_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `device` = ' + pool.escape(device) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err1, row1) {
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while disabling authenticator app (1)'
            });

            return cooldown(false, true);
        }

        if(row1.length <= 0){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'Your identity verification session expired. Please refresh the page!'
            });

            return cooldown(false, true);
        }

        pool.query('SELECT * FROM `authenticator_app` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0 AND `activated` = 1', function(err2, row2) {
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while disabling authenticator app (2)'
                });

                return cooldown(false, true);
            }

            if(row2.length <= 0){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'You have already disabled authentication app method'
                });

                return cooldown(false, true);
            }

            pool.query('UPDATE `authenticator_app` SET `removed` = 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0 AND `activated` = 1', function(err3, row3) {
                if(err3) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while disabling authenticator app (3)'
                    });

                    return cooldown(false, true);
                }

                if(row3.affectedRows <= 0) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while disabling authenticator app (4)'
                    });

                    return cooldown(false, true);
                }

                pool.query('UPDATE `twofactor_authentication` SET `removed` = 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `method` = ' + pool.escape("authenticator_app") + ' AND `removed` = 0', function(err4) {
                    if(err4){
                        emitSocketToUser(socket, 'message', 'error', {
                            message: 'An error occurred while disabling authenticator app (5)'
                        });

                        return cooldown(false, true);
                    }

                    emitSocketToUser(socket, 'account', 'disable_twofa_method', {
                        method: 'authenticator_app'
                    });

                    cooldown(false, false);
                });
            });
        });
    });
}

/* ----- CLIENT USAGE ----- */
function manageAuthenticatorApp(user, socket, device, cooldown){
    cooldown(true, true);

    pool.query('SELECT * FROM `users_security_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `device` = ' + pool.escape(device) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err1, row1) {
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while managing authenticator app (1)'
            });

            return cooldown(false, true);
        }

        if(row1.length <= 0){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'Your identity verification session expired. Please refresh the page!'
            });

            return cooldown(false, true);
        }

        pool.query('SELECT `id` FROM `authenticator_app` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0 AND `activated` = 1', function(err2, row2) {
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while managing authenticator app (2)'
                });

                return cooldown(false, true);
            }

            if(row2.length <= 0){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'Authentication app method is not enabled'
                });

                return cooldown(false, true);
            }

            pool.query('SELECT `code`, `used` FROM `authenticator_app_recovery_codes` WHERE `appid` = ' + pool.escape(row2[0].id) + ' AND `removed` = 0', function(err3, row3) {
                if(err3) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while managing authenticator app (3)'
                    });

                    return cooldown(false, true);
                }

                var codes = row3.map(a => ({
                    code: a.code,
                    used: parseInt(a.used)
                }));

                emitSocketToUser(socket, 'account', 'authenticator_app_codes', { codes });

                cooldown(false, false);
            });
        });
    });
}

/* ----- CLIENT USAGE ----- */
function generateCodesAuthenticatorApp(user, socket, device, cooldown){
    cooldown(true, true);

    pool.query('SELECT * FROM `users_security_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `device` = ' + pool.escape(device) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err1, row1) {
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while generating codes authenticator app (1)'
            });

            return cooldown(false, true);
        }

        if(row1.length <= 0){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'Your identity verification session expired. Please refresh the page!'
            });

            return cooldown(false, true);
        }

        pool.query('SELECT `id` FROM `authenticator_app` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `removed` = 0 AND `activated` = 1', function(err2, row2) {
            if(err2) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while generating codes authenticator app (2)'
                });

                return cooldown(false, true);
            }

            if(row2.length <= 0){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'Authentication app method is not enabled'
                });

                return cooldown(false, true);
            }

            pool.query('UPDATE `authenticator_app_recovery_codes` SET `removed` = 1 WHERE `appid` = ' + pool.escape(row2[0].id) + ' AND `removed` = 0', function(err3) {
                if(err3) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while generating codes authenticator app (3)'
                    });

                    return cooldown(false, true);
                }

                var codes = Array.from(Array(10), function(){
                    return generateHexCode(10).toUpperCase();
                });

                registerCodeAuthenticatorApp(row1[0].id, codes, 0, function(err4){
                    if(err4) {
                        emitSocketToUser(socket, 'message', 'error', {
                            message: err4.message
                        });

                        return cooldown(false, true);
                    }

                    emitSocketToUser(socket, 'account', 'authenticator_app_codes', { codes: codes.map(a => ({
                        code: a,
                        used: 0
                    })) });

                    cooldown(false, false);
                });
            });
        });
    });
}

/* ----- INTERNAL USAGE ----- */
function registerCodeAuthenticatorApp(appid, codes, codeid, callback){
    if(codeid >= codes.length) return callback(null);

    pool.query('INSERT INTO `authenticator_app_recovery_codes` SET `code` = ' + pool.escape(codes[codeid]) + ', `appid` = ' + pool.escape(appid) + ', `time` = ' + pool.escape(time()), function(err1, row1) {
        if(err1) return callback(new Error('An error occurred while registering code authenticator app (1)'));

        if(row1.affectedRows <= 0) return callback(new Error('An error occurred while registering code authenticator app (2)'));

        registerCodeAuthenticatorApp(appid, codes, codeid + 1, callback);
    });
}

/* ----- CLIENT USAGE ----- */
function setTwofaPrimaryMethod(user, socket, method, device, cooldown){
    var method_allowed = [ 'email_verification', 'authenticator_app' ];
	if(!method_allowed.includes(method)) {
        emitSocketToUser(socket, 'message', 'error', {
            message: 'Invalid primary method!'
        });

        return cooldown(false, true);
    }

    pool.query('SELECT * FROM `users_security_requests` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `device` = ' + pool.escape(device) + ' AND `removed` = 0 AND `expire` > ' + pool.escape(time()), function(err1, row1) {
        if(err1) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while setting twofa primary method (1)'
            });

            return cooldown(false, true);
        }

        if(row1.length <= 0){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'Your identity verification session expired. Please refresh the page!'
            });

            return cooldown(false, true);
        }

        pool.query('UPDATE `twofactor_authentication` SET `removed` = 1 WHERE `userid` = ' + pool.escape(user.userid) + ' AND `method` != ' + pool.escape(method) + ' AND `removed` = 0', function(err2, row2) {
            if(err2){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while setting twofa primary method (2)'
                });

                return cooldown(false, true);
            }

            if(row2.affectedRows <= 0) {
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'Primary 2FA method already set!'
                });

                return cooldown(false, true);
            }

            pool.query('INSERT INTO `twofactor_authentication` SET `userid` = ' + pool.escape(user.userid) + ', `method` = ' + pool.escape(method) + ', `time` = ' + pool.escape(time()), function(err3, row3) {
                if(err3){
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while setting twofa primary method (3)'
                    });

                    return cooldown(false, true);
                }

                if(row3.affectedRows <= 0) {
                    emitSocketToUser(socket, 'message', 'error', {
                        message: 'An error occurred while setting twofa primary method (4)'
                    });

                    return cooldown(false, true);
                }

                emitSocketToUser(socket, 'account', 'primary_twofa_method', { method });

                cooldown(false, false);
            });
        });
    });
}

/* ----- CLIENT USAGE ----- */
function getAccountTransactions(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `users_transactions` WHERE `userid` = ' + pool.escape(user.userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account transactions (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'account_transactions', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `service`, `amount`, `time` FROM `users_transactions` WHERE `userid` = ' + pool.escape(user.userid) + ' ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting account transactions (2)'
                });

				return cooldown(false, true);
			}

			row2.reverse();

            var list = row2.map(a => ({
                id: a.id,
                service: a.service,
                amount: getFormatAmount(a.amount),
                date: makeDate(new Date(a.time * 1000))
            }));

            list.reverse();

            emitSocketToUser(socket, 'pagination', 'account_transactions', {
                list: list,
                pages: pages,
                page: page
            });

            cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getAccountDeposits(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `steam_transactions` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `type` = "deposit" AND `refill` = 0 UNION ALL SELECT COUNT(*) AS `count` FROM `crypto_transactions` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `type` = "deposit"', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account deposits (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1.reduce((acc, cur) => acc + cur.count, 0) / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'account_deposits', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `tradeofferid` AS `id`, `status`, `amount`, IF(status = 3, amount, 0) AS `paid`, "steam" AS `method`, `game`, `time` FROM `steam_transactions` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `type` = "deposit" AND `refill` = 0 UNION ALL SELECT `transactionid` AS `id`, `status`, `amount`, `paid` * `exchange` AS `paid`, "crypto" AS `method`, `currency` AS `game`, `time` FROM `crypto_transactions` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `type` = "deposit" ORDER BY `time` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting account deposits (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var status = {
                    'crypto': item.status == 5 ? 'completed' : item.status == 4 ? 'partially_paid' : item.status < 0 ? 'declined' : 'pending',
                    'steam': item.status == 3 ? 'completed' : item.status == 2 ? 'clearing' : item.status < 0 ? 'declined' : 'pending'
                }[item.method];

                return {
                    id: item.id || '-',
                    amount: getFormatAmount(item.amount),
                    paid: getFormatAmount(item.paid),
                    method: item.game,
                    status: status,
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'account_deposits', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getAccountWithdrawals(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `steam_transactions` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `type` = "withdraw" AND `refill` = 0 UNION ALL SELECT COUNT(*) AS `count` FROM `crypto_transactions` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `type` = "withdraw"', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account withdrawals (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1.reduce((acc, cur) => acc + cur.count, 0) / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'account_withdrawals', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `tradeofferid` AS `id`, `status`, `amount`, "steam" AS `method`, `game`, `time` FROM `steam_transactions` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `type` = "withdraw" AND `refill` = 0 UNION ALL SELECT `transactionid` AS `id`, `status`, `amount`, "crypto" AS `method`, `currency` AS `game`, `time` FROM `crypto_transactions` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `type` = "withdraw" ORDER BY `time` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting account withdrawals (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var status = {
                    'crypto': item.status == 4 ? 'completed' : item.status < 0 ? 'declined' : 'pending',
                    'steam': item.status == 3 ? 'completed' : item.status == 2 ? 'clearing' : item.status < 0 ? 'declined' : 'pending'
                }[item.method];

                return {
                    id: item.id || '-',
                    amount: getFormatAmount(item.amount),
                    method: item.game,
                    status: status,
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'account_withdrawals', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getAccountRouletteHistory(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `roulette_bets` INNER JOIN `roulette_rolls` ON roulette_bets.gameid = roulette_rolls.id WHERE roulette_bets.userid = ' + pool.escape(user.userid) + ' AND roulette_rolls.ended = 1', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account roulette history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'account_roulette_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT roulette_bets.id, roulette_bets.amount, roulette_bets.color, roulette_rolls.roll, roulette_bets.time FROM `roulette_bets` INNER JOIN `roulette_rolls` ON roulette_bets.gameid = roulette_rolls.id WHERE roulette_bets.userid = ' + pool.escape(user.userid) + ' AND roulette_rolls.ended = 1 ORDER BY roulette_bets.id DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting account roulette history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var colors = [];

                if(item.roll == 0) colors.push('green');
                else if(item.roll >= 1 && item.roll <= 7) colors.push('red');
                else if(item.roll >= 8 && item.roll <= 14) colors.push('black');

                if(item.roll == 4 || item.roll == 11) colors.push('bait');

                var amount = getFormatAmount(item.amount);
                var winnings = 0;
                if(colors.includes(item.color)) winnings = getFormatAmount(amount * config.games.games.roulette.multipliers[item.color]);

                var profit = getFormatAmount(winnings - amount);

                return {
                    id: item.id,
                    option: item.color,
                    amount: amount,
                    profit: profit,
                    status: colors.includes(item.color) ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'account_roulette_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getAccountDiceHistory(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `dice_bets` WHERE `userid` = ' + pool.escape(user.userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account dice history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'account_dice_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `amount`, `multiplier`, `roll`, `mode`, `chance`, `time` FROM `dice_bets` WHERE `userid` = ' + pool.escape(user.userid) + ' ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting account dice history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var roll = roundedToFixed(item.roll, 2);
                var chance = roundedToFixed(item.chance, 2);

                var win = false;

                if(item.mode == 'under' && roll < chance) win = true;
                if(item.mode == 'over' && roll >= roundedToFixed(100 - chance, 2)) win = true;

                var amount = getFormatAmount(item.amount);
                var winnings = 0;
                if(win) winnings = getFormatAmount(amount * roundedToFixed(item.multiplier, 2));

                var profit = getFormatAmount(winnings - amount);

                return {
                    id: item.id,
                    roll: roll,
                    amount: amount,
                    profit: profit,
                    status: win ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'account_dice_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getAccountUnboxingHistory(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `unboxing_bets` WHERE `userid` = ' + pool.escape(user.userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account unboxing history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'account_unboxing_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `amount`, `winning`, `time` FROM `unboxing_bets` WHERE `userid` = ' + pool.escape(user.userid) + ' ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting account unboxing history (1)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var amount = getFormatAmount(item.amount);
                var winning = getFormatAmount(JSON.parse(item.winning)[0].price);

                return {
                    id: item.id,
                    amount: amount,
                    winning: winning,
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'account_unboxing_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getAccountCasebattleHistory(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `casebattle_bets` INNER JOIN `casebattle_games` ON casebattle_bets.gameid = casebattle_games.id WHERE casebattle_bets.userid = ' + pool.escape(user.userid) + ' AND casebattle_bets.canceled = 0 AND casebattle_games.canceled = 0 AND casebattle_games.ended = 1', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account casebattle history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'account_casebattle_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT casebattle_bets.id, MAX(IF(casebattle_bets.position = casebattle_winnings.position, 1, 0)) AS `status`, casebattle_games.amount, MAX(IF(casebattle_bets.position = casebattle_winnings.position, casebattle_winnings.items, 0)) AS `items`, MAX(IF(casebattle_bets.position = casebattle_winnings.position, casebattle_winnings.amount, 0)) AS `winnings`, casebattle_bets.creator, casebattle_games.mode, casebattle_games.free, casebattle_bets.time FROM `casebattle_bets` INNER JOIN `casebattle_games` ON casebattle_bets.gameid = casebattle_games.id INNER JOIN `casebattle_winnings` ON casebattle_winnings.gameid = casebattle_games.id WHERE casebattle_bets.userid = ' + pool.escape(user.userid) + ' AND casebattle_bets.canceled = 0 AND casebattle_games.canceled = 0 AND casebattle_games.ended = 1 GROUP BY casebattle_bets.id ORDER BY casebattle_bets.id DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting account casebattle history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var amount = getFormatAmount(item.amount);

                if(parseInt(item.creator) && parseInt(item.free)){
                    var total_players = [ 2, 3, 4, 4 ][parseInt(item.mode)];

                    amount = getFormatAmount(amount * total_players);
                } else if(parseInt(item.free)) amount = 0;

                var winning = 0;
                if(parseInt(item.status)) winning = getFormatAmount(JSON.parse(item.items).reduce((acc, cur) => getFormatAmount(acc + getFormatAmount(cur.price)), 0) + getFormatAmount(item.winnings));

                return {
                    id: item.id,
                    amount: amount,
                    winning: winning,
                    status: parseInt(item.status) ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'account_casebattle_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getAccountUpgraderHistory(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `upgrader_bets` WHERE `userid` = ' + pool.escape(user.userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account upgrader history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'account_upgrader_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `items`, `amount`, `winning`, `roll`, `game`, `chance`, `time` FROM `upgrader_bets` WHERE `userid` = ' + pool.escape(user.userid) + ' ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting account upgrader history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var roll = roundedToFixed(item.roll, 2);
                var chance = roundedToFixed(item.chance, 2);

                var win = false;

                if(item.game == 'under' && roll < chance) win = true;
                if(item.game == 'over' && roll >= roundedToFixed(100 - chance, 2)) win = true;

                var amount = getFormatAmount(JSON.parse(item.items).reduce((acc, cur) => getFormatAmount(acc + getFormatAmount(cur.price)), 0) + getFormatAmount(item.amount));
                var winnings = 0;
                if(win) winnings = JSON.parse(item.winning).reduce((acc, cur) => getFormatAmount(acc + getFormatAmount(cur.price)), 0);

                var profit = getFormatAmount(winnings - amount);

                return {
                    id: item.id,
                    roll: roll,
                    amount: amount,
                    profit: profit,
                    status: win ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'account_upgrader_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getAccountTowerHistory(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `tower_bets` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `ended` = 1', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account tower history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'account_tower_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `amount`, `winning`, `difficulty`, `time` FROM `tower_bets` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `ended` = 1 ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting account tower history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var amount = getFormatAmount(item.amount);
                var winnings = getFormatAmount(item.winning);

                var profit = getFormatAmount(winnings - amount);

                return {
                    id: item.id,
                    difficulty: item.difficulty,
                    amount: amount,
                    profit: profit,
                    status: profit > 0 ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'account_tower_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getAccountMinesweeperHistory(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `minesweeper_bets` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `ended` = 1', function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account minesweeper history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'account_minesweeper_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `amount`, `winning`, `bombs`, `time` FROM `minesweeper_bets` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `ended` = 1 ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting account minesweeper history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var amount = getFormatAmount(item.amount);
                var winnings = getFormatAmount(item.winning);

                var profit = getFormatAmount(winnings - amount);

                return {
                    id: item.id,
                    bombs: item.bombs,
                    amount: amount,
                    profit: profit,
                    status: profit > 0 ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'account_minesweeper_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getAccountBlackjackHistory(user, socket, page, cooldown){
    cooldown(true, true);

    if(isNaN(Number(page))){
        emitSocketToUser(socket, 'message', 'error', {
            message: 'Invalid page!'
        });

        return cooldown(false, true);
    }

    page = parseInt(page);

    pool.query('SELECT COUNT(*) AS `count` FROM `blackjack_bets` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `ended` = 1', function(err1, row1){
        if(err1){
            emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account blackjack history (1)'
            });

            return cooldown(false, true);
        }

        var pages = Math.ceil(row1[0].count / 10);

        if(pages <= 0){
            emitSocketToUser(socket, 'pagination', 'account_blackjack_history', {
                list: [],
                pages: 1,
                page: 1
            });

            return cooldown(false, false);
        }

        if(page <= 0 || page > pages) {
            emitSocketToUser(socket, 'message', 'error', {
                message: 'Invalid page!'
            });

            return cooldown(false, true);
        }

        pool.query('SELECT `id`, `amount`, `winning`, `result`, `player_hand`, `dealer_hand`, `time` FROM `blackjack_bets` WHERE `userid` = ' + pool.escape(user.userid) + ' AND `ended` = 1 ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
            if(err2){
                emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting account blackjack history (2)'
                });

                return cooldown(false, true);
            }

            var list = row2.map(function(item){
                var amount = getFormatAmount(item.amount);
                var winnings = getFormatAmount(item.winning);
                var profit = getFormatAmount(winnings - amount);

                var player = [];
                var dealer = [];

                try { player = item.player_hand ? JSON.parse(item.player_hand) : []; } catch (e) {}
                try { dealer = item.dealer_hand ? JSON.parse(item.dealer_hand) : []; } catch (e) {}

                return {
                    id: item.id,
                    result: item.result || '-',
                    player: player,
                    dealer: dealer,
                    amount: amount,
                    profit: profit,
                    status: profit > 0 ? 'win' : (profit < 0 ? 'loss' : 'push'),
                    date: makeDate(new Date(item.time * 1000))
                };
            });

            emitSocketToUser(socket, 'pagination', 'account_blackjack_history', {
                list: list,
                pages: pages,
                page: page
            });

            cooldown(false, false);
        });
    });
}

/* ----- CLIENT USAGE ----- */
function getAccountPlinkoHistory(user, socket, page, cooldown){
	cooldown(true, true);

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);

	pool.query('SELECT COUNT(*) AS `count` FROM `plinko_bets` WHERE `userid` = ' + pool.escape(user.userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account plinko history (1)'
            });

			return cooldown(false, true);
		}

		var pages = Math.ceil(row1[0].count / 10);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'account_plinko_history', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		pool.query('SELECT `id`, `amount`, `multiplier`, `difficulty`, `rows`, `time` FROM `plinko_bets` WHERE `userid` = ' + pool.escape(user.userid) + ' ORDER BY `id` DESC LIMIT 10 OFFSET ' + pool.escape(page * 10 - 10), function(err2, row2){
			if(err2){
				emitSocketToUser(socket, 'message', 'error', {
                    message: 'An error occurred while getting account plinko history (2)'
                });

				return cooldown(false, true);
			}

			var list = row2.map(function(item){
                var amount = getFormatAmount(item.amount);
                var winnings = getFormatAmount(amount * roundedToFixed(item.multiplier, 2));

                var profit = getFormatAmount(winnings - amount);

                return {
                    id: item.id,
                    difficulty: item.difficulty,
                    rows: item.rows,
                    amount: amount,
                    profit: profit,
                    status: profit > 0 ? 'win': 'loss',
                    date: makeDate(new Date(item.time * 1000))
                };
            });

			emitSocketToUser(socket, 'pagination', 'account_plinko_history', {
				list: list,
				pages: pages,
				page: page
			});

			cooldown(false, false);
		});
	});
}

/* ----- CLIENT USAGE ----- */
function getAccountInventory(user, socket, page, order, game, search, cooldown){
	cooldown(true, true);

	var order_allowed = [ 0, 1, 2, 3, 4 ];
	if(!order_allowed.includes(order)){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid order!'
		});

		return cooldown(false, true);
	}

	var game_allowed = [ 'cs2', 'rust' ];
	if(!game_allowed.includes(game)){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid game!'
		});

		return cooldown(false, true);
	}

	if(isNaN(Number(page))){
		emitSocketToUser(socket, 'message', 'error', {
			message: 'Invalid page!'
		});

		return cooldown(false, true);
	}

	page = parseInt(page);
	search = search.trim();

	pool.query('SELECT `id`, `status`, `itemid`, `time` FROM `users_items` WHERE `userid` = ' + pool.escape(user.userid), function(err1, row1){
		if(err1){
			emitSocketToUser(socket, 'message', 'error', {
                message: 'An error occurred while getting account inventory (1)'
            });

			return cooldown(false, true);
		}

		var listitems = row1.filter(a => itemsService.items[a.itemid].game == game).map(a => ({
            id: a.id,
            status: parseInt(a.status),
            itemid: a.itemid,
            name: itemsService.items[a.itemid].name,
            price: getFormatAmount(itemsService.items[a.itemid].price),
            time: parseInt(a.time)
        }));

        listitems = listitems.filter(a => a.name.toLowerCase().indexOf(search.toLowerCase()) >= 0);

        var pages = Math.ceil(listitems.length / 100);

		if(pages <= 0){
			emitSocketToUser(socket, 'pagination', 'account_inventory', {
				list: [],
				pages: 1,
				page: 1
			});

			return cooldown(false, false);
		}

		if(page <= 0 || page > pages) {
			emitSocketToUser(socket, 'message', 'error', {
				message: 'Invalid page!'
			});

			return cooldown(false, true);
		}

		if(order == 0) listitems.sort((a, b) => b.time - a.time );
        else if(order == 1) listitems.sort((a, b) => a.name.localeCompare(b.name));
        else if(order == 2) listitems.sort((a, b) => b.name.localeCompare(a.name));
        else if(order == 3) listitems.sort((a, b) => a.price - b.price );
        else if(order == 4) listitems.sort((a, b) => b.price - a.price );

        var result = listitems.slice((page - 1) * 100, page * 100);

        var list = result.map(a => ({
            id: a.id,
            status: a.status,
            name: itemsService.items[a.itemid].name,
            image: itemsService.items[a.itemid].image,
            price: getFormatAmount(itemsService.items[a.itemid].price),
            color: getColorByQuality(itemsService.items[a.itemid].quality)
        }));

        emitSocketToUser(socket, 'pagination', 'account_inventory', {
            list: list,
            pages: pages,
            page: page
        });

        cooldown(false, false);
	});
}

module.exports = {
    saveEmail, saveTradelink, saveWebapiToken,
    mutePlayer, sendTip,
    saveProfileSettings, applyDepositBonus, setExclusionAccount, removeSessionAccount, removeAllSessionsAccount,
    enableEmailVerification, activateEmailVerification, disableEmailVerification, enableAuthenticatorApp, activateAuthenticatorApp, disableAuthenticatorApp, manageAuthenticatorApp, generateCodesAuthenticatorApp, setTwofaPrimaryMethod,
    getAccountTransactions, getAccountDeposits, getAccountWithdrawals, getAccountRouletteHistory, getAccountDiceHistory, getAccountUnboxingHistory, getAccountCasebattleHistory, getAccountUpgraderHistory, getAccountTowerHistory, getAccountMinesweeperHistory, getAccountBlackjackHistory, getAccountPlinkoHistory, getAccountInventory
}